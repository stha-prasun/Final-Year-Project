# Page Builder — Simple Frontend Implementation

## Goal

Keep the page builder frontend at the same simplicity level as `EditTask`:

- one `page` state object
- small handler functions
- `axios` calls with `withCredentials: true`
- `elements` stays a normal array
- add/update/delete by element `id`
- no `.push()` or `.splice()`
- no reducer, repository, factory, or dictionary keyed by id

This document is a frontend guide only. It does not change the backend API.

## API Endpoint

Use the existing Dashboard environment variable:

```env
VITE_API_ENDPOINT=http://localhost:8000/api/v1
```

```jsx
const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT
```

Do not hardcode a separate `PAGE_API_ENDPOINT`.

## State

One state object, just like the `form` object in `EditTask`:

```jsx
const [page, setPage] = useState({
  title: 'Untitled page',
  canvasWidth: 1280,
  canvasHeight: 1100,
  canvasBackground: '#FFFFFF',
  elements: [],
})

const [selectedId, setSelectedId] = useState(null)
const canvasRef = useRef(null)

const selectedElement = page.elements.find(
  (element) => element.id === selectedId,
)
```

## Add Element

Generate the id once when the element is created:

```jsx
const addElement = (type, x, y) => {
  const element = {
    id: crypto.randomUUID(),
    type,
    text: 'New',
    x,
    y,
    width: 200,
    height: 80,
  }

  setPage((previous) => ({
    ...previous,
    elements: [...previous.elements, element],
  }))

  setSelectedId(element.id)
}
```

No `.push()`. The new element is appended with array spread.

## Update Element

```jsx
const updateElement = (id, changes) => {
  setPage((previous) => ({
    ...previous,
    elements: previous.elements.map((element) =>
      element.id === id ? { ...element, ...changes } : element,
    ),
  }))
}
```

Examples:

```jsx
updateElement(id, { text: 'Hello' })
updateElement(id, { x: 200, y: 120 })
updateElement(id, { backgroundColor: '#FAC461' })
updateElement(id, { borderWidth: 4 })
```

## Move Element

```jsx
const startMove = (element, event) => {
  event.preventDefault()
  setSelectedId(element.id)

  const startRect = canvasRef.current.getBoundingClientRect()
  const offsetX = event.clientX - startRect.left - element.x
  const offsetY = event.clientY - startRect.top - element.y

  const move = (moveEvent) => {
    const rect = canvasRef.current.getBoundingClientRect()

    updateElement(element.id, {
      x: Math.max(0, moveEvent.clientX - rect.left - offsetX),
      y: Math.max(0, moveEvent.clientY - rect.top - offsetY),
    })
  }

  const stop = () => {
    document.removeEventListener('pointermove', move)
    document.removeEventListener('pointerup', stop)
    document.removeEventListener('pointercancel', stop)
  }

  document.addEventListener('pointermove', move)
  document.addEventListener('pointerup', stop)
  document.addEventListener('pointercancel', stop)
}
```

## Delete Element

```jsx
const deleteElement = (id) => {
  setPage((previous) => ({
    ...previous,
    elements: previous.elements.filter((element) => element.id !== id),
  }))

  setSelectedId(null)
}
```

No `.splice()`. The element is removed with `filter`.

## Render Elements

```jsx
{page.elements.map((element) => (
  <div
    key={element.id}
    onPointerDown={(event) => startMove(element, event)}
    style={{
      position: 'absolute',
      left: element.x,
      top: element.y,
      width: element.width,
      minHeight: element.height,
    }}
  >
    {element.text}
  </div>
))}
```

If the existing `PageCanvas.jsx` is kept, pass the array directly:

```jsx
<PageCanvas
  elements={page.elements}
  selectedId={selectedId}
  onSelect={setSelectedId}
  onElementPointerDown={startMove}
/>
```

## Toolbar

```jsx
<input
  value={selectedElement?.text ?? ''}
  onChange={(event) =>
    updateElement(selectedElement.id, { text: event.target.value })
  }
/>

<input
  type="number"
  value={selectedElement?.x ?? ''}
  onChange={(event) =>
    updateElement(selectedElement.id, { x: Number(event.target.value) })
  }
/>

<input
  type="number"
  value={selectedElement?.y ?? ''}
  onChange={(event) =>
    updateElement(selectedElement.id, { y: Number(event.target.value) })
  }
/>

<button type="button" onClick={() => deleteElement(selectedElement.id)}>
  Delete
</button>
```

## Save Page

`PATCH /api/v1/pages/:id` accepts the page object and optionally replaces all elements.

```jsx
const savePage = async (pageId) => {
  const response = await axios.patch(
    `${API_ENDPOINT}/pages/${pageId}`,
    page,
    { withCredentials: true },
  )

  toast.success(response.data.message)
}
```

The local element `id` is ignored by the backend DTO whitelist.

## Load Page

Use the protected admin route so drafts can be edited:

```jsx
const loadPage = async (pageId) => {
  const response = await axios.get(
    `${API_ENDPOINT}/pages/admin/${pageId}`,
    { withCredentials: true },
  )

  const data = response.data.page

  setPage({
    title: data.title,
    canvasWidth: data.canvasWidth,
    canvasHeight: data.canvasHeight,
    canvasBackground: data.canvasBackground,
    elements: data.elements,
  })
}
```

## Why This Is Simple

- `page` is the only nested object, just like `form` in `EditTask`.
- Element changes are three small functions: add, update, delete.
- No `.push()` or `.splice()`.
- No dictionary keyed by id.
- No reducer, repository, factory, or Redux requirement.
- The selected element is the only `.find()` call, and only for the toolbar.

## Notes

- Use string IDs such as `crypto.randomUUID()`.
- The backend returns fresh element IDs after a `PATCH` because it replaces all elements.
- While editing, the local state is the source of truth.
- After reload, the page is loaded from the API with the server-generated IDs.
- Element order is the array order in the frontend.
