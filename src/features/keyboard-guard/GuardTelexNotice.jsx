import { useEffect, useState } from 'react';

export default function GuardTelexNotice({ confirmationMode }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="guard-telex-notice" role="status" aria-hidden={!visible} data-visible={visible}>
      🚀 Gõ tiếng Việt bằng Telex ngay trong game.
      <br />
      Tắt UniKey để tránh trùng dấu.{' '}
      {confirmationMode === 'enter' ? 'Nhấn Enter để bắn!' : 'Gõ đúng từ để bắn.'}
    </div>
  );
}
