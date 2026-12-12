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
  const style = {
    left: `${element.x}px`,
    top: `${element.y}px`,
    width: `${element.width}px`,
    minHeight: `${element.height}px`,
  }

  if (element.backgroundColor) style.backgroundColor = element.backgroundColor
  if (element.textColor) style.color = element.textColor
  if (element.borderColor) style.borderColor = element.borderColor
  if (element.cornerRadius != null) {
    style.borderRadius = `${element.cornerRadius}px`
  }
  if (element.borderWidth != null) {
    style.borderWidth = `${element.borderWidth}px`
    style.borderStyle = element.type === 'box' ? 'dashed' : 'solid'
  }

  return style
}

const PageCanvas = ({
  canvasRef,
  width,
  height,
  background,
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
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: background || '#FFFFFF',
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
          onPointerDown={(event) => onElementPointerDown(element, event)}
        >
          {element.text}
        </div>
      ))}
    </div>
  )
}

export default PageCanvas
