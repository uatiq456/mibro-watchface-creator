import styles from './Header.module.css';

function Header() {
  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <span className={styles.logo}>⌚ Mibro Watchface Creator</span>
        <span className={styles.version}>v1.0</span>
      </div>
    </nav>
  )
}

export default Header;