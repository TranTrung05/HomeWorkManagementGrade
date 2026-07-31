import { useRef, useState } from 'react';

const SWIPE_THRESHOLD = 70; // px - vuốt quá ngưỡng này mới coi là xác nhận thao tác xóa
const MAX_DRAG = 90;

/**
 * SwipeableRow - vuốt trái hoặc phải để lộ nút "Xóa", chạm nút để xác nhận xóa.
 * Vuốt không đủ xa sẽ tự bật lại về vị trí ban đầu (không xóa nhầm).
 */
export default function SwipeableRow({ onDelete, onClick, children }) {
  const [dragX, setDragX] = useState(0);
  const [revealed, setRevealed] = useState(null); // 'left' | 'right' | null
  const startX = useRef(0);
  const dragging = useRef(false);

  function handleTouchStart(e) {
    startX.current = e.touches[0].clientX;
    dragging.current = true;
  }

  function handleTouchMove(e) {
    if (!dragging.current) return;
    const delta = e.touches[0].clientX - startX.current;
    const clamped = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, delta));
    setDragX(clamped);
  }

  function handleTouchEnd() {
    dragging.current = false;
    if (dragX <= -SWIPE_THRESHOLD) {
      setRevealed('right'); // vuốt sang trái -> lộ nút xóa bên phải
      setDragX(-MAX_DRAG);
    } else if (dragX >= SWIPE_THRESHOLD) {
      setRevealed('left'); // vuốt sang phải -> lộ nút xóa bên trái
      setDragX(MAX_DRAG);
    } else {
      setRevealed(null);
      setDragX(0);
    }
  }

  function reset() {
    setRevealed(null);
    setDragX(0);
  }

  function handleConfirmDelete() {
    reset();
    onDelete?.();
  }

  function handleRowClick() {
    if (revealed) {
      reset(); // nếu đang lộ nút xóa, chạm vào nội dung sẽ đóng lại thay vì mở chi tiết
      return;
    }
    onClick?.();
  }

  return (
    <div className="swipeable-row-wrapper">
      <div className="swipeable-row-action swipeable-row-action-left">
        <button onClick={handleConfirmDelete}>Xóa</button>
      </div>
      <div className="swipeable-row-action swipeable-row-action-right">
        <button onClick={handleConfirmDelete}>Xóa</button>
      </div>
      <div
        className="swipeable-row-content"
        style={{ transform: `translateX(${dragX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleRowClick}
      >
        {children}
      </div>
    </div>
  );
}