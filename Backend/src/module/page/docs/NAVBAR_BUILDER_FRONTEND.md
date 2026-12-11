# Navbar Builder — Simple Frontend Implementation

## Goal

Keep the navbar builder frontend at the same simplicity level as `EditTask`:

- one `navbar` state object
- small handler functions
- `axios` calls with `withCredentials: true`
- `items` stays a normal array
- add/update/delete items by `id`
- add/update/remove dropdown kids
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

Do not hardcode a separate navbar endpoint.

## State

One state object, just like the `form` object in `EditTask`:

```jsx
const [navbar, setNavbar] = useState({
  brand: 'Tvashta',
  logo: '',
  align: 'flex-end',
  bg: '#ffffff',
  fg: '#1F2B26',
  accent: '#FAC461',
  items: [],
})
```

## Load Navbar

```jsx
useEffect(() => {
  const loadNavbar = async () => {
    const response = await axios.get(`${API_ENDPOINT}/navbar`)
    setNavbar(response.data.navbar)
  }

  loadNavbar()
}, [])
```

## Save Navbar

```jsx
const saveNavbar = async () => {
  const response = await axios.put(`${API_ENDPOINT}/navbar`, navbar, {
    withCredentials: true,
  })

  toast.success(response.data.message)
}
```

## Update Branding / Colours

```jsx
const updateSettings = (changes) => {
  setNavbar((previous) => ({ ...previous, ...changes }))
}
```

Examples:

```jsx
updateSettings({ brand: 'Tvashta' })
updateSettings({ bg: '#ffffff', fg: '#1F2B26', accent: '#FAC461' })
updateSettings({ align: 'flex-end' })
```

## Add Item

`id` is numeric because the backend navbar item DTO expects a numeric client id.

```jsx
const addItem = () => {
  const nextId =
    Math.max(0, ...navbar.items.map((item) => item.id)) + 1
  const nextOrder =
    Math.max(-1, ...navbar.items.map((item) => item.sortOrder)) + 1

  const item = {
    id: nextId,
    type: 'link',
    label: 'New link',
    url: '#',
    sortOrder: nextOrder,
  }

  setNavbar((previous) => ({
    ...previous,
    items: [...previous.items, item],
  }))
}
```

No `.push()`. The new item is appended with array spread.

## Update Item

```jsx
const updateItem = (id, changes) => {
  setNavbar((previous) => ({
    ...previous,
    items: previous.items.map((item) =>
      item.id === id ? { ...item, ...changes } : item,
    ),
  }))
}
```

Examples:

```jsx
updateItem(id, { label: 'About' })
updateItem(id, { url: '/about' })
updateItem(id, { type: 'btn' })
```

## Delete Item

```jsx
const deleteItem = (id) => {
  setNavbar((previous) => ({
    ...previous,
    items: previous.items.filter((item) => item.id !== id),
  }))
}
```

No `.splice()`. The item is removed with `filter`.

## Dropdown Kids

### Add Kid

```jsx
const addKid = (itemId) => {
  setNavbar((previous) => ({
    ...previous,
    items: previous.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            kids: [...(item.kids ?? []), { label: 'New item', url: '#' }],
          }
        : item,
    ),
  }))
}
```

### Update Kid

```jsx
const updateKid = (itemId, index, changes) => {
  setNavbar((previous) => ({
    ...previous,
    items: previous.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            kids: item.kids.map((kid, kidIndex) =>
              kidIndex === index ? { ...kid, ...changes } : kid,
            ),
          }
        : item,
    ),
  }))
}
```

### Remove Kid

```jsx
const removeKid = (itemId, index) => {
  setNavbar((previous) => ({
    ...previous,
    items: previous.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            kids: item.kids.filter((_, kidIndex) => kidIndex !== index),
          }
        : item,
    ),
  }))
}
```

## Logo Upload

```jsx
const uploadLogo = async (file) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await axios.post(
    `${API_ENDPOINT}/uploads/image`,
    formData,
    { withCredentials: true },
  )

  return response.data.url
}
```

## Render

Keep the existing components and pass the simple state down:

```jsx
<NavbarPreview settings={navbar} />

<ItemList
  items={navbar.items}
  onAdd={addItem}
  onUpdate={updateItem}
  onDelete={deleteItem}
  onUpdateKid={updateKid}
  onAddKid={addKid}
  onRemoveKid={removeKid}
/>

<BrandStylePanel
  settings={navbar}
  onChange={updateSettings}
  onUploadLogo={uploadLogo}
/>
```

## Why This Is Simple

- `navbar` is the only nested object, just like `form` in `EditTask`.
- Item changes are three small functions: add, update, delete.
- Kid changes are three small functions: add, update, remove.
- No `.push()` or `.splice()`.
- No dictionary keyed by id.
- No reducer, repository, factory, or Redux requirement.

## Notes

- `id` stays numeric for navbar items because the backend DTO validates it as an integer.
- `sortOrder` is computed as `max + 1` when adding.
- Dropdown kids only exist for `type: 'drop'`.
- Saving sends the whole `navbar` object with `PUT /navbar`.
- Loading uses `GET /navbar`, which is public.
- Auth is only needed for saving and uploading.
