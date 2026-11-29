import './ui/styles.css';
import './game/phaserGame';
import { showScreen } from './ui/router';
import { splashScreen } from './ui/screens/splash';

const preventDefault = (event: Event) => event.preventDefault();
document.addEventListener('contextmenu', preventDefault);
document.addEventListener('gesturestart', preventDefault);
document.addEventListener('dblclick', preventDefault);

showScreen(splashScreen);
