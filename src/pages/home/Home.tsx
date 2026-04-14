import WatchFaceEditor from '../../components/editor/WatchFaceEditor';
import styles from './Home.module.css';

export default function Home() {
  return (
    <div className={styles.home}>
      <WatchFaceEditor />
    </div>
  );
}