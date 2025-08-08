import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import {  } from 'firebase/firestore';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faXmark, faTrash, faPenToSquare } from '@fortawesome/free-solid-svg-icons';


export default function StickyNotes() {
    const [comments, setComments] = useState<any[]>([]);
    const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [sortType, setSortType] = useState<'newest' | 'oldest'>('newest');
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editingText, setEditingText] = useState('');
    const [editingTitle, setEditingTitle] = useState('');
    const [editingCommentCharCount, setEditingCommentCharCount] = useState(0);
    const [editingTitleCharCount, setEditingTitleCharCount] = useState(0);
    const [submitting, setSubmitting] = useState(false);


    useEffect(() => {
        const q = query(
          collection(db, 'comments'),
          orderBy('createdAt', sortType === 'newest' ? 'desc' : 'asc')
        );
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const commentsData: any[] = [];
          querySnapshot.forEach((doc) => {
            commentsData.push({ id: doc.id, ...doc.data() });
          });
          setComments(commentsData);
        });
      
        return () => unsubscribe();
      }, [sortType]);
    
      const toggleDropdown = () => setIsOpen(!isOpen);
      const handleSelect = (type: 'newest' | 'oldest') => {
        setSortType(type);
        setIsOpen(false);
      };

    const stickyColors = ['#1F2544', '#474F7A', '#81689D'];

    function getRandomStickyColor() {
      return stickyColors[Math.floor(Math.random() * stickyColors.length)];
    }
    
    function getRandomRotation() {
      return Math.floor(Math.random() * 10 - 5); 
    }

    const handleDelete = async (id: string) => {
        try {
          await deleteDoc(doc(db, 'comments', id));
          console.log('Comment deleted');
        } catch (error) {
          console.error('Error deleting comment:', error);
        }
      };
      
      const handleEdit = (id: string, currentText: string, currentTitle: string) => {
        setEditingCommentId(id);
        setEditingText(currentText);
        setEditingTitle(currentTitle || '');
        setEditingCommentCharCount(currentText.length);
        setEditingTitleCharCount(currentTitle?.length || 0);
        setEditModalOpen(true);
      };
      
      const toggleExpanded = (id: string) => {
        setExpandedComments(prev => ({
          ...prev,
          [id]: !prev[id]
        }));
      };
      
    return(
    <div className='main-container'>
        <div className="modal-buttons">
            <div className="dropdown-container">
              <button className="sort-btn dropdown-toggle" onClick={toggleDropdown}>
                <FontAwesomeIcon icon={faSort} /> Sort
              </button>
              {isOpen && (
                <div className="dropdown-menu">
                  <button className="dropdown-item" onClick={() => handleSelect('newest')}>Newest</button>
                  <button className="dropdown-item" onClick={() => handleSelect('oldest')}>Oldest</button>
                </div>
              )}
        </div>
        </div>
        
        <div className="sticky-note-container">
              {comments.length === 0 ? (
                <p>No comments yet.</p>
              ) : (comments.slice(0, 30).map((comment) => (
                <div className="sticky-note"key={comment.id} style={{
                    backgroundColor: getRandomStickyColor(),
                    '--rotation': `${getRandomRotation()}deg`
                  } as React.CSSProperties}
                >
              
                    <div className="comment-title-container">
                      <p className='comment-title'>{comment.title || 'none'}</p>
                    </div>
                    <div className="comment-timestamp-container">
                      <small className='comment-timestamp'>{comment.createdAt.toDate().toLocaleString()}</small>
                    </div>
                    <div className="comment-content-container">
                        <p className='comment-text'>
                            {expandedComments[comment.id]
                            ? comment.text
                            : comment.text.length > 100
                                ? `${comment.text.slice(0, 100)}...`
                                : comment.text}
                        </p>
                        {comment.text.length > 100 && (
                            <button
                            className="see-more-btn"
                            onClick={() => toggleExpanded(comment.id)}
                            >
                            {expandedComments[comment.id] ? 'See less' : 'See more'}
                            </button>
                        )}
                        </div>


                    <div className="comment-actions">
                    <button className="edit-btn" onClick={() => handleEdit(comment.id, comment.text, comment.title)}> <FontAwesomeIcon icon={faPenToSquare} /></button>
                    <button className="delete-btn" onClick={() => handleDelete(comment.id)}><FontAwesomeIcon icon={faTrash} /></button>
                    </div>

                </div>
              
                ))
              )}
        </div>
    
        {editModalOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="add-comment-header-container">
                <div className="new-comment-header-container">
                  <h2 className='comments-header'>Edit Comment</h2>
                </div>
            
                  <div className="exit-icon-container">
                    <button type="button" className="btn-icon" onClick={() => setEditModalOpen(false)}>
                      <FontAwesomeIcon className='icon' icon={faXmark} /> 
                    </button>
                  </div>
          
              </div>

              <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (!editingCommentId) return;

                    setSubmitting(true); // Start submitting state

                    try {
                    await updateDoc(doc(db, 'comments', editingCommentId), {
                        text: editingText,
                        title: editingTitle,
                        editedAt: new Date(),
                    });
                    // Reset form and modal
                    setEditModalOpen(false);
                    setEditingCommentId(null);
                    setEditingText('');
                    setEditingTitle('');
                    } catch (error) {
                    console.error('Error updating comment:', error);
                    } finally {
                    setSubmitting(false); // End submitting state
                    }
                }}
                >

                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="Title"
                    value={editingTitle}
                    onChange={(e) => {
                      setEditingTitle(e.target.value);
                      setEditingTitleCharCount(e.target.value.length);
                    }}
                    className="comment-input-title"
                    maxLength={72}
                  />
                  <p className="char-count">{editingTitleCharCount}/72</p>
                </div>

                <div className="textarea-wrapper">
                  <textarea
                    value={editingText}
                    onChange={(e) => {
                      setEditingText(e.target.value);
                      setEditingCommentCharCount(e.target.value.length);
                    }}
                    placeholder="Edit your comment..."
                    className="comment-textarea"
                    maxLength={300}
                    required
                  />
                  <p className="char-count">{editingCommentCharCount}/300</p>
                </div>

                <div className="modal-buttons">
                  <button type="button" onClick={() => setEditModalOpen(false)}>Cancel</button>
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Updating...' : 'Update'}
                </button>

                </div>
              </form>
            </div>
          </div>
        )}

    </div>
    )}

