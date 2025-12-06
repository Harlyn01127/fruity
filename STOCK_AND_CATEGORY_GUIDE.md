# Stock and Category Implementation Guide

## ⚠️ Important Notice

The `ProductManagement.jsx` file encountered corruption issues during automated edits. Below are the manual steps and code snippets needed to complete the implementation.

## 1. SQL Scripts to Run in Supabase

### Add Category Column
Run this in your Supabase SQL Editor (file: `add_category_column.sql`):
```sql
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category TEXT;

UPDATE products 
SET category = 'Other' 
WHERE category IS NULL;
```

### Add Stock Column
Run this in your Supabase SQL Editor (file: `add_stock_column.sql`):
```sql
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS stock INTEGER DEFAULT 0;

UPDATE products 
SET stock = 0 
WHERE stock IS NULL;
```

## 2. ProductManagement.jsx Changes Needed

### Add Category Color Helper Function
Add this after the imports:
```javascript
// Helper function to get category color
const getCategoryColor = (category) => {
	const colors = {
		'Fruit Juice': 'bg-orange-500 text-white',
		'Smoothie': 'bg-pink-500 text-white',
		'Detox': 'bg-green-500 text-white',
		'Energy Drink': 'bg-yellow-500 text-white',
		'Tea': 'bg-amber-600 text-white',
		'Other': 'bg-slate-500 text-white'
	};
	return colors[category] || 'bg-slate-500 text-white';
};
```

### Update Form State
Change the formData state to include stock:
```javascript
const [formData, setFormData] = useState({
	name: '',
	description: '',
	price: '',
	image_url: '',
	category: '',
	stock: ''  // ADD THIS
});
```

### Update Database Operations
In `handleSubmit`, add `stock` to both UPDATE and INSERT operations:
```javascript
// For UPDATE:
.update({
	name: formData.name,
	description: formData.description,
	price: parseFloat(formData.price),
	image_url: formData.image_url,
	category: formData.category,
	stock: parseInt(formData.stock)  // ADD THIS
})

// For INSERT:
.insert([{
	name: formData.name,
	description: formData.description,
	price: parseFloat(formData.price),
	image_url: formData.image_url,
	category: formData.category,
	stock: parseInt(formData.stock),  // ADD THIS
	created_by: user?.id
}])
```

### Update handleEdit
Add stock to the formData:
```javascript
const handleEdit = (product) => {
	setEditingProduct(product);
	setFormData({
		name: product.name,
		description: product.description,
		price: product.price.toString(),
		image_url: product.image_url,
		category: product.category || '',
		stock: product.stock?.toString() || '0'  // ADD THIS
	});
	setShowModal(true);
};
```

### Update Form Resets
Update all `setFormData` calls to include stock:
```javascript
setFormData({ name: '', description: '', price: '', image_url: '', category: '', stock: '' });
```

### Add Stock Input in Modal
Add this after the Category field in the modal form:
```javascript
{/* Stock */}
<div>
	<label className="block text-sm font-medium text-slate-700">Stock</label>
	<input
		type="number"
		name="stock"
		value={formData.stock}
		onChange={handleInputChange}
		required
		step="1"
		min="0"
		className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-500/20"
		placeholder="50"
	/>
</div>
```

### Update Product Card Display
Replace the product image div with this to add category badge:
```javascript
{/* Product Image */}
<div className="relative aspect-square overflow-hidden bg-slate-50">
	{/* Category Badge - Top Left */}
	{product.category && (
		<div className={`absolute top-2 left-2 z-10 rounded-md px-2 py-1 text-xs font-semibold ${getCategoryColor(product.category)}`}>
			{product.category}
		</div>
	)}
	
	{product.image_url ? (
		<img
			src={product.image_url}
			alt={product.name}
			className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
		/>
	) : (
		<div className="flex h-full w-full items-center justify-center">
			<svg className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
			</svg>
		</div>
	)}
</div>
```

### Update Product Info Section
Replace the price line with this to show stock:
```javascript
{/* Product Info */}
<div className="p-4">
	<h3 className="font-semibold text-slate-900 line-clamp-1">{product.name}</h3>
	<p className="mt-1 text-xs text-slate-500 line-clamp-2">{product.description}</p>
	<div className="mt-3 flex items-center justify-between">
		<p className="text-xl font-bold text-lime-600">₱{Math.round(product.price)}</p>
		<p className="text-sm text-slate-600">
			Stock: <span className={`font-semibold ${product.stock > 0 ? 'text-lime-600' : 'text-red-600'}`}>
				{product.stock || 0}
			</span>
		</p>
	</div>
```

## 3. User Dashboard Changes

Apply the same category badge and stock display changes to `src/User/Dashboard.jsx`.

## Category Color Coding

- **Fruit Juice**: Orange (bg-orange-500)
- **Smoothie**: Pink (bg-pink-500)
- **Detox**: Green (bg-green-500)
- **Energy Drink**: Yellow (bg-yellow-500)
- **Tea**: Amber (bg-amber-600)
- **Other**: Gray (bg-slate-500)

All badges are positioned in the top-left corner of product images with white text.
