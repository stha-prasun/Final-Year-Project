const STYLES = {
  heading:
    'flex items-center text-5xl font-bold leading-tight tracking-tight text-ink',
  text: 'flex items-center text-lg text-ink',
  button:
    'flex items-center justify-center border-2 border-ink bg-marker px-4 text-base font-semibold text-ink',
  box: 'flex items-center justify-center border-2 border-dashed border-ink bg-blush p-4 text-base text-ink',
  image:
    'flex items-center justify-center border-2 border-ink bg-sage text-base text-ink',
}

const PageCanvas = ({
  canvasRef,
  canvas,
  elements,
  selectedId,
  onSelect,
  onDeselect,
  onDragOver,
  onDrop,
  onElementMouseDown,
}) => {
  return (
    <div
      ref={canvasRef}
      className="page-canvas mx-auto"
      style={{ width: `${canvas.width}px`, height: `${canvas.height}px` }}
      onClick={onDeselect}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {elements.map((element) => (
        <div
          key={element.id}
          className={`canvas-element ${STYLES[element.type]} ${
            selectedId === element.id ? 'selected' : ''
          }`}
          style={{
            left: `${element.x}px`,
            top: `${element.y}px`,
            width: `${element.width}px`,
            minHeight: `${element.height}px`,
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect(element.id)
          }}
          onMouseDown={(event) => onElementMouseDown(element.id, event)}
        >
          {element.text}
        </div>
      ))}
    </div>
  )
}

export default PageCanvas
