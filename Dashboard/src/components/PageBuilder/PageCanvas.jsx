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

const elementStyle = (element) => {
  const style = element.style || {}

  return {
    left: `${element.x}px`,
    top: `${element.y}px`,
    width: `${element.width}px`,
    minHeight: `${element.height}px`,
    ...(style.bg ? { backgroundColor: style.bg } : {}),
    ...(style.color ? { color: style.color } : {}),
    ...(style.borderColor ? { borderColor: style.borderColor } : {}),
    ...(style.borderWidth != null
      ? {
          borderWidth: `${style.borderWidth}px`,
          borderStyle: element.type === 'box' ? 'dashed' : 'solid',
        }
      : {}),
    ...(style.radius != null ? { borderRadius: `${style.radius}px` } : {}),
  }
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
  onElementPointerDown,
}) => {
  return (
    <div
      ref={canvasRef}
      className="page-canvas mx-auto"
      style={{
        width: `${canvas.width}px`,
        height: `${canvas.height}px`,
        backgroundColor: canvas.background || '#FFFFFF',
      }}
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
          style={elementStyle(element)}
          onClick={(event) => {
            event.stopPropagation()
            onSelect(element.id)
          }}
          onPointerDown={(event) => onElementPointerDown(element.id, event)}
        >
          {element.text}
        </div>
      ))}
    </div>
  )
}

export default PageCanvas
