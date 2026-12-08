interface TrafficLightsProps {
  onClose?: () => void
  onMinimize?: () => void
  onZoom?: () => void
  zoomed?: boolean
}

export function TrafficLights({ onClose, onMinimize, onZoom, zoomed }: TrafficLightsProps) {
  return (
    <div className="traffic-lights" role="group" aria-label="窗口控制">
      <button
        type="button"
        className="traffic-light traffic-light--close"
        aria-label="关闭窗口预览"
        onClick={onClose}
      />
      <button
        type="button"
        className="traffic-light traffic-light--minimize"
        aria-label="最小化到演示条"
        onClick={onMinimize}
      />
      <button
        type="button"
        className="traffic-light traffic-light--zoom"
        aria-label={zoomed ? '还原窗口尺寸' : '切换缩放窗口'}
        aria-pressed={zoomed}
        onClick={onZoom}
      />
    </div>
  )
}
