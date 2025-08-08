import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment } from '@fortawesome/free-solid-svg-icons';

export default function Navigation() {

  return (
      <nav className='nav-container'>
          <div className="logo-container">
            <p className="logo-name"> <FontAwesomeIcon icon={faComment} /> Echofy </p>
          </div>
      </nav>
  );
}
