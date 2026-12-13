const STYLES = {
  heading: 'flex items-center font-bold leading-tight tracking-tight text-ink',
  text: 'flex items-center text-ink',
  button:
    'flex items-center justify-center border-2 border-ink bg-marker px-4 font-semibold text-ink',
  box: 'flex items-center justify-center border-2 border-dashed border-ink bg-blush p-4 text-ink',
  image:
    'flex items-center justify-center border-2 border-ink bg-sage text-ink',
}

const BASE_FONT_SIZE = {
  heading: 48,
  text: 18,
  button: 16,
  box: 16,
  image: 16,
}

const resolveGeometry = (element, device, scale) => {
  if (device === 'mobile') {
    return {
      x: element.mobileX ?? Math.round(element.x * scale),
      y: element.mobileY ?? Math.round(element.y * scale),
      width:
        element.mobileWidth ?? Math.max(1, Math.round(element.width * scale)),
      height:
        element.mobileHeight ?? Math.max(1, Math.round(element.height * scale)),
    }
  }

  return {
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
  }
}

const elementStyle = (element, device, scale) => {
  const geometry = resolveGeometry(element, device, scale)
  const baseFontSize = BASE_FONT_SIZE[element.type] ?? 16

  const style = {
    left: `${geometry.x}px`,
    top: `${geometry.y}px`,
    width: `${geometry.width}px`,
    minHeight: `${geometry.height}px`,
    fontSize: `${device === 'mobile' ? baseFontSize * scale : baseFontSize}px`,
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
  device = 'desktop',
  scale = 1,
  zoom = 1,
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
      className="mx-auto"
      style={{
        width: `${width * zoom}px`,
        height: `${height * zoom}px`,
        flex: 'none',
      }}
    >
      <div
        ref={canvasRef}
        className="page-canvas"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: background || '#FFFFFF',
          transform: zoom === 1 ? undefined : `scale(${zoom})`,
          transformOrigin: 'top left',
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
            style={elementStyle(element, device, scale)}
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
    </div>
  )
}

export default PageCanvas
