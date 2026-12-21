import React, { useEffect, useState } from 'react'
import { MdOutlineDriveFolderUpload } from "react-icons/md";
import { Link, useNavigate, useParams } from 'react-router-dom';
import Select from "react-select";
import iziToast from "izitoast";
import axios from 'axios';
import useProductOptions from './useProductOptions';
import { productTypes } from './productTypes';

// Names are same as the API, so the form can be sent directly
const emptyForm = {
  parent_category_id: '',
  sub_category_id: '',
  sub_sub_category_id: '',
  name: '',
  code: '',
  product_type: '',
  short_description: '',
  long_description: '',
  dimension: '',
  estimated_delivery_days: '',
  is_best_seller: '',
  is_top_rated: '',
  sale_price: '',
  actual_price: '',
  order: '',
};

// image : preview, file : new selected file, name : already uploaded image
const emptyBlock = { image: null, file: null, name: null };

export default function AddProduct() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(emptyForm);
  const [savedProduct, setSavedProduct] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [colors, setColors] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [imageBlocks, setImageBlocks] = useState([emptyBlock]);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  // id : categories of the saved product are also required in the dropdown, even if they are inactive now
  const categories = useProductOptions('parent-categories', {
    id: savedProduct?.parent_category_id?._id
  });
  const subCategories = useProductOptions('sub-categories', {
    parent_category_id: formData.parent_category_id,
    id: savedProduct?.sub_category_id?._id
  }, formData.parent_category_id !== '');
  const subSubCategories = useProductOptions('sub-sub-categories', {
    parent_category_id: formData.parent_category_id,
    sub_category_id: formData.sub_category_id,
    id: savedProduct?.sub_sub_category_id?._id
  }, formData.sub_category_id !== '');
  const materialOptions = useProductOptions('materials');
  const colorOptions = useProductOptions('colors');

  // Load the product to update
  useEffect(() => {
    if (!id) return;

    axios.post(`${import.meta.env.VITE_API_URL}products/details/${id}`)
      .then((result) => {
        if (result.data._status) {
          const product = result.data._data;
          const imagePath = result.data._image_url;

          const savedForm = {};
          Object.keys(emptyForm).forEach((key) => {
            savedForm[key] = String(product[key] ?? '');
          })

          setFormData({
            ...savedForm,
            parent_category_id: product.parent_category_id?._id || '',
            sub_category_id: product.sub_category_id?._id || '',
            sub_sub_category_id: product.sub_sub_category_id?._id || '',
          });
          setMaterials(product.material_id.map((v) => ({ value: v._id, label: v.name })));
          setColors(product.color_id.map((v) => ({ value: v._id, label: v.name })));
          setSelectedImage(product.image ? imagePath + product.image : '');
          setImageBlocks([
            ...product.images.map((name) => ({ image: imagePath + name, file: null, name: name })),
            emptyBlock
          ]);
          setSavedProduct(product);
        } else {
          iziToast.error({
            title: "Error",
            message: result.data._message,
            position: "topRight",
          });
          navigate('/product/view');
        }
      })
      .catch(() => {
        iziToast.error({
          title: "Error",
          message: "Something went wrong.",
          position: "topRight",
        });
      })
  }, [id, navigate])

  // Show or remove the error of one field
  const updateError = (fieldName, hasError) => {
    setErrors((oldErrors) => {
      const updated = oldErrors.filter((v) => v !== fieldName);
      return hasError ? [...updated, fieldName] : updated;
    });
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    const updated = { ...formData, [name]: value };

    // Old child categories do not belong to the new parent
    if (name === 'parent_category_id') {
      updated.sub_category_id = '';
      updated.sub_sub_category_id = '';
    }

    if (name === 'sub_category_id') {
      updated.sub_sub_category_id = '';
    }

    setFormData(updated);
    updateError(name, value.trim() === '');
  }

  const handleMainImage = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      updateError('image', false);
    }
  };

  const handleGalleryImage = (event, index) => {
    const file = event.target.files[0];

    if (!file) return;

    const updated = [...imageBlocks];
    updated[index] = { image: URL.createObjectURL(file), file: file, name: null };

    // Add a new empty block, when the image is selected in the last block
    if (index === imageBlocks.length - 1) {
      updated.push(emptyBlock);
    }

    setImageBlocks(updated);
    updateError('images', false);

    // So that the same file can be selected again after removing it
    event.target.value = '';
  };

  const handleRemoveBlock = (index) => {
    setImageBlocks(imageBlocks.filter((_, i) => i !== index));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = Object.keys(emptyForm).filter((key) => formData[key].trim() === '');

    if (!selectedImage) newErrors.push('image');
    if (!imageBlocks.some((v) => v.image)) newErrors.push('images');
    if (materials.length === 0) newErrors.push('material_id');
    if (colors.length === 0) newErrors.push('color_id');

    setErrors(newErrors);

    if (newErrors.length > 0) {
      iziToast.error({
        title: "Error",
        message: "Please fill all the required fields.",
        position: "topRight",
      });
      return;
    }

    // It has all the inputs of the form, only the gallery images are added separately
    const data = new FormData(event.target);

    imageBlocks.forEach((v) => {
      if (v.file) {
        data.append('images', v.file);
      } else if (v.name) {
        data.append('old_images', v.name);
      }
    })

    setSaving(true);

    const request = id
      ? axios.put(`${import.meta.env.VITE_API_URL}products/update/${id}`, data)
      : axios.post(`${import.meta.env.VITE_API_URL}products/create`, data);

    request
      .then((result) => {
        if (result.data._status) {
          iziToast.success({
            title: "Success",
            message: result.data._message,
            position: "topRight",
          });
          navigate('/product/view');
        } else {
          // Show the validation messages of the API, for example : name is already in use
          const messages = Object.values(result.data._error || {}).filter((v) => typeof v === 'string');

          iziToast.error({
            title: "Error",
            message: messages.join(' ') || result.data._message,
            position: "topRight",
          });
        }
      })
      .catch(() => {
        iziToast.error({
          title: "Error",
          message: "Something went wrong.",
          position: "topRight",
        });
      })
      .finally(() => setSaving(false))
  };

  const title = id ? 'Update Product' : 'Add Product';
  const labelClass = "block mb-2 text-md font-medium text-gray-700";
  const inputClass = `text-[17px] border border-gray-300 rounded-lg block w-full py-2.5 px-3
    focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500 disabled:bg-slate-100 disabled:cursor-not-allowed`;
  const multiSelectStyles = {
    control: (base) => ({ ...base, minHeight: 48, borderRadius: 8 }),
    menu: (base) => ({ ...base, zIndex: 20 }),
  };

  // Common props of input, textarea and select
  const fieldProps = (name) => ({
    id: name,
    name: name,
    value: formData[name],
    onChange: handleChange,
    className: inputClass,
  });

  const showError = (name, message) => (
    errors.includes(name) && <p className="text-red-600 text-sm mt-1">{message}</p>
  );

  return (
    <section className="w-full">

      {/* Breadcrumb */}
      <nav className="flex border-b sticky top-0 z-[999] bg-white px-6 py-3 shadow-sm">
        <ol className="inline-flex items-center space-x-2 text-gray-600">
          <li><Link to="/dashboard" className="text-md font-medium hover:text-indigo-600">Home</Link></li>
          <li>/</li>
          <li><Link to="/product/view" className="text-md font-medium hover:text-indigo-600">Product</Link></li>
          <li>/</li>
          <li><span className="text-md font-semibold text-gray-900">{title}</span></li>
        </ol>
      </nav>


      {/* BODY */}
      <div className="w-full min-h-[680px] px-5 bg-slate-50 py-10">

        <div className="mx-auto">

          <h3
            className="text-[24px] font-semibold
            bg-gradient-to-r from-indigo-600 to-indigo-500
            py-3 px-5 rounded-t-lg text-white border border-indigo-500"
          >
            {title}
          </h3>


          <form
            onSubmit={handleSubmit}
            noValidate
            className="border border-slate-200 border-t-0 bg-white p-6 rounded-b-lg shadow-sm"
          >

            {/* Categories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-3">

              <div className="mb-6">
                <label htmlFor="parent_category_id" className={labelClass}>Parent Category</label>
                <select {...fieldProps('parent_category_id')}>
                  <option value="">Select Parent Category</option>
                  {categories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                </select>
                {showError('parent_category_id', 'Parent category is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="sub_category_id" className={labelClass}>Sub Category</label>
                <select {...fieldProps('sub_category_id')} disabled={!formData.parent_category_id}>
                  <option value="">Select Sub Category</option>
                  {subCategories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                </select>
                {showError('sub_category_id', 'Sub category is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="sub_sub_category_id" className={labelClass}>Sub Sub Category</label>
                <select {...fieldProps('sub_sub_category_id')} disabled={!formData.sub_category_id}>
                  <option value="">Select Sub Sub Category</option>
                  {subSubCategories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                </select>
                {showError('sub_sub_category_id', 'Sub sub category is required')}
              </div>

            </div>

            {/* Name, code, type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-3">

              <div className="mb-6">
                <label htmlFor="name" className={labelClass}>Product Name</label>
                <input type="text" {...fieldProps('name')} autoComplete="off" placeholder="Enter product name" />
                {showError('name', 'Product name is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="code" className={labelClass}>Product Code</label>
                <input type="text" {...fieldProps('code')} autoComplete="off" placeholder="Enter product code" />
                {showError('code', 'Product code is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="product_type" className={labelClass}>Product Type</label>
                <select {...fieldProps('product_type')}>
                  <option value="">Select Product Type</option>
                  {productTypes.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
                </select>
                {showError('product_type', 'Product type is required')}
              </div>

            </div>

            {/* Materials, colors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-3">

              <div className="mb-6">
                <label htmlFor="material_id" className={labelClass}>Materials</label>
                <Select
                  inputId="material_id"
                  name="material_id"
                  options={materialOptions}
                  isMulti
                  value={materials}
                  styles={multiSelectStyles}
                  onChange={(value) => {
                    setMaterials(value);
                    updateError('material_id', value.length === 0);
                  }}
                />
                {showError('material_id', 'Materials required')}
              </div>

              <div className="mb-6">
                <label htmlFor="color_id" className={labelClass}>Colors</label>
                <Select
                  inputId="color_id"
                  name="color_id"
                  options={colorOptions}
                  isMulti
                  value={colors}
                  styles={multiSelectStyles}
                  onChange={(value) => {
                    setColors(value);
                    updateError('color_id', value.length === 0);
                  }}
                />
                {showError('color_id', 'Colors required')}
              </div>

            </div>

            {/* Descriptions */}
            <div className="mb-6">
              <label htmlFor="short_description" className={labelClass}>Short Description</label>
              <textarea {...fieldProps('short_description')} placeholder="Enter short description" />
              {showError('short_description', 'Short description is required')}
            </div>

            <div className="mb-6">
              <label htmlFor="long_description" className={labelClass}>Description</label>
              <textarea {...fieldProps('long_description')} rows={6} placeholder="Enter description" />
              {showError('long_description', 'Description is required')}
            </div>

            {/* Main image */}
            <div className="flex mb-6 flex-col">
              <p className={labelClass}>Image</p>
              <ImageBox
                image={selectedImage}
                name="image"
                label="Select product image"
                onChange={handleMainImage}
              />
              {showError('image', 'Image is required')}
            </div>

            {/* Gallery images */}
            <div className="flex mb-6 flex-col">
              <p className={labelClass}>Multiple Images</p>

              <div className="flex flex-wrap gap-5">
                {imageBlocks.map((block, index) => (
                  <div key={index} className="relative">

                    {block.image && (
                      <button
                        type="button"
                        onClick={() => handleRemoveBlock(index)}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute top-2 right-2 z-10 bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-full cursor-pointer"
                      >
                        ✕
                      </button>
                    )}

                    <ImageBox
                      image={block.image}
                      label={`Select gallery image ${index + 1}`}
                      onChange={(event) => handleGalleryImage(event, index)}
                    />

                  </div>
                ))}
              </div>

              {showError('images', 'At least one image required')}
            </div>

            {/* Dimension, delivery, flags */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-3">

              <div className="mb-6">
                <label htmlFor="dimension" className={labelClass}>Dimension</label>
                <input type="text" {...fieldProps('dimension')} autoComplete="off" placeholder="e.g. 72 x 36 x 30 inch" />
                {showError('dimension', 'Dimension is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="estimated_delivery_days" className={labelClass}>Estimated Delivery Days</label>
                <input type="text" {...fieldProps('estimated_delivery_days')} autoComplete="off" placeholder="e.g. 5-7 Days" />
                {showError('estimated_delivery_days', 'Estimated delivery days is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="is_best_seller" className={labelClass}>Best Seller</label>
                <select {...fieldProps('is_best_seller')}>
                  <option value="">Select</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
                {showError('is_best_seller', 'Best seller is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="is_top_rated" className={labelClass}>Top Rated</label>
                <select {...fieldProps('is_top_rated')}>
                  <option value="">Select</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
                {showError('is_top_rated', 'Top rated is required')}
              </div>

            </div>

            {/* Prices, order */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-3">

              <div className="mb-6">
                <label htmlFor="sale_price" className={labelClass}>Sale Price</label>
                <input type="number" {...fieldProps('sale_price')} min={1} placeholder="Enter sale price" />
                {showError('sale_price', 'Sale price is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="actual_price" className={labelClass}>Actual Price</label>
                <input type="number" {...fieldProps('actual_price')} min={1} placeholder="Enter actual price" />
                {showError('actual_price', 'Actual price is required')}
              </div>

              <div className="mb-6">
                <label htmlFor="order" className={labelClass}>Order</label>
                <input type="number" {...fieldProps('order')} min={1} placeholder="Enter order" />
                {showError('order', 'Order is required')}
              </div>

            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="mt-3 cursor-pointer text-white bg-indigo-600 hover:bg-indigo-700
                disabled:bg-slate-400 disabled:cursor-not-allowed
                font-medium rounded-lg text-md px-6 py-2.5 shadow-sm transition-all"
              >
                {id ? 'Update' : 'Submit'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </section>
  )
}

function ImageBox({ image, name, label, onChange }) {
  return (
    <div className="relative w-60 h-60 border border-slate-200 rounded-lg overflow-hidden shadow bg-slate-100">

      {image ? (
        <img src={image} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className="relative w-full h-full overflow-hidden bg-slate-200 rounded-lg flex flex-col items-center justify-center gap-4">

          <div className="absolute inset-0 bg-slate-300 animate-pulse"></div>

          <div className="relative flex flex-col items-center gap-3">
            <MdOutlineDriveFolderUpload className="text-slate-600" size={55} />
            <div className="w-28 h-3 bg-slate-400 rounded-full"></div>
            <div className="w-20 h-3 bg-slate-400 rounded-full"></div>
          </div>
        </div>
      )}

      <input
        type="file"
        name={name}
        accept="image/*"
        aria-label={label}
        onChange={onChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
    </div>
  )
}
