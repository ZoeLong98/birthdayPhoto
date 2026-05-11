import { useNavigate } from 'react-router-dom';
import HappyBirthdayText from '../components/HappyBirthdayText';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const handleTakePhoto = () => {
    navigate('/camera');
  };

  return (
    <div className="landing-container">
      <div className="landing-content">
        <HappyBirthdayText />

        <button className="photo-btn" onClick={handleTakePhoto}>
          take a photo?
        </button>
      </div>
    </div>
  );
}
