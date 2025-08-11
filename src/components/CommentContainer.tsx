import { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import StickyNotes from './VariationDisplayComments/StickyNotes';
import { collection, addDoc, Timestamp, onSnapshot, query, orderBy } from 'firebase/firestore';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faXmark, faFaceSmile   } from '@fortawesome/free-solid-svg-icons';
import EmojiPicker from 'emoji-picker-react';
import ReCAPTCHA from 'react-google-recaptcha';


export default function CommentContainer() {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [comment, setComment] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<'title' | 'comment' | null>(null);
  const [titleCharCount, setTitleCharCount] = useState<number>(0);
  const [commentCharCount, setCommentCharCount] = useState<number>(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  type Comment = {
    title: string;
    text: string;
    createdAt: Timestamp;
  };
  
  
  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
  
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const commentsData: any[] = [];
        querySnapshot.forEach((doc) => {
          commentsData.push({ id: doc.id, ...doc.data() });
        });
        setComments(commentsData);
        setLoading(false); // Set loading to false after data is fetched
      },
      (error) => {
        console.error('Error fetching comments:', error);
        setLoading(false); // Still set loading to false on error
      }
    );
  
    return () => unsubscribe();
  }, []);

    const handleEmojiClick = (emojiData: any) => {
      if (focusedField === 'title') {
        setTitle(prev => prev + emojiData.emoji);
      } else if (focusedField === 'comment') {
        setComment(prev => prev + emojiData.emoji);
      }
      setShowEmojiPicker(false);
    };
    
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
      e.preventDefault();
    
      if (!captchaToken) {
        alert("Please verify you're not a robot.");
        return;
      }
    
      const newComment: Comment = {
        title,
        text: comment,
        createdAt: Timestamp.now(),
      };
    
      try {
        setSubmitting(true); // Start loading
        await addDoc(collection(db, 'comments'), newComment);
        setComment('');
        setTitle('');
        setCaptchaToken(null);
        setTitleCharCount(0);
        setCommentCharCount(0);
        setShowModal(false);
      } catch (err) {
        console.error('Error adding comment:', err);
      } finally {
        setSubmitting(false); 
      }
    };
    
    
    const handleClear = () => {
      setTitle('');
      setComment('');
      setTitleCharCount(0);
      setCommentCharCount(0);
    };
  
    

  return (
    <div className='comments-container'>
      <div className="main-content">
      <div className="main-header-container">
        <p className="main-header">
          Where voices echo on the wall
        </p>
      </div>

      <div className="btn-container">
              <button className="btn-add-comment" type="button" onClick={() => setShowModal(true)}>
                      <FontAwesomeIcon icon={faPlus} /> New Comment
              </button>
        </div>
      {loading ? (
        <div className="comments-container">
          <p>Loading comments...</p>
        </div>
      ) : (
        <div className='main-container'>
         <StickyNotes />
        </div>

      )}
    </div>

    {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="add-comment-header-container">
            <div className="new-comment-header-container">
                <h2 className='comments-header'>New Comment</h2>
            </div>

           <div className="icons-containers-btn">
           <div className="exit-icon-container">
            <button type="button" className="btn-icon" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                    <FontAwesomeIcon className='icon' icon={faFaceSmile } /> 
            </button> 
            {showEmojiPicker && (
              <div className="emoji-picker-container">
                <EmojiPicker onEmojiClick={handleEmojiClick} />
              </div>
            )}
            </div>

            <div className="exit-icon-container">
                <button type="button" className="btn-icon" onClick={() => setShowModal(false)}>
                    <FontAwesomeIcon className='icon' icon={faXmark} /> 
                </button>
                
            </div>
           </div>
            </div>
            <form onSubmit={handleSubmit}>
            <div className="input-wrapper">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTitleCharCount(e.target.value.length);
                }}
                onFocus={() => setFocusedField('title')}
                className="comment-input-title"
                maxLength={72}
              />
              <p className="char-count">{titleCharCount}/72</p>
            </div>

            <div className="textarea-wrapper">
              <textarea
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setCommentCharCount(e.target.value.length);
                }}
                onFocus={() => setFocusedField('comment')}
                placeholder="Type your comment here..."
                required
                className="comment-textarea"
                maxLength={300}
              />
              <p className="char-count">{commentCharCount}/300</p>
            </div>
                <div className="captcha-container">
                <ReCAPTCHA
                    sitekey="6LfdwaErAAAAAGq-8EuVCVeMZz-mL1Z00EYF7KqK"
                    onChange={(token) => setCaptchaToken(token)}
                  />
                </div>
              <div className="modal-buttons">
                <button type="button" onClick={() => handleClear()}>
                  Clear
                </button>
                <button type="submit" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
  );
};


