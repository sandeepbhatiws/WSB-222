import React, { useEffect, useState } from 'react'
import { FaEdit } from "react-icons/fa";
import { Link, useParams } from 'react-router-dom';
import iziToast from "izitoast";
import axios from 'axios';
import { productTypes } from './productTypes';

export default function ProductDetails() {

  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [imagePath, setImagePath] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.post(`${import.meta.env.VITE_API_URL}products/details/${id}`)
      .then((result) => {
        if (result.data._status) {
          setProduct(result.data._data);
          setImagePath(result.data._image_url);
          setActiveImage(result.data._data.image || result.data._data.images[0] || '');
        } else {
          iziToast.error({
            title: "Error",
            message: result.data._message,
            position: "topRight",
          });
          setProduct(null);
        }
      })
      .catch(() => {
        iziToast.error({
          title: "Error",
          message: "Something went wrong.",
          position: "topRight",
        });
      })
      .finally(() => setLoading(false))
  }, [id])

  return (
    <section className="w-full">

      {/* Breadcrumb */}
      <nav className="flex border-b bg-white px-6 py-3 shadow-sm">
        <ol className="inline-flex items-center space-x-2 text-gray-600">
          <li><Link to="/dashboard" className="text-md font-medium hover:text-indigo-600">Home</Link></li>
          <li>/</li>
          <li><Link to="/product/view" className="text-md font-medium hover:text-indigo-600">Product</Link></li>
          <li>/</li>
          <li className="text-md font-medium text-gray-900">Product Details</li>
        </ol>
      </nav>

      <div className="p-4">

        {/* Header */}
        <div className="bg-slate-100 flex justify-between items-center py-3 px-4 rounded-t-md border border-slate-300">
          <div className="text-[26px] font-semibold">Product Details</div>

          <div className="flex gap-3 items-center">
            <Link
              to="/product/view"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm border border-slate-300 transition-all"
            >
              Back
            </Link>

            {product && (
              <Link
                to={`/product/edit/${product._id}`}
                className="flex items-center gap-2 text-white bg-indigo-600 hover:bg-indigo-700 text-sm px-5 py-2.5 rounded-lg shadow-sm transition-all"
              >
                <FaEdit /> Edit Product
              </Link>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="border border-t-0 rounded-b-md border-slate-300 bg-white p-6">

          {!product && (
            <p className="text-center text-gray-600 py-10">
              {loading ? 'Loading...' : 'No Record Found'}
            </p>
          )}

          {product && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Images */}
                <ProductImages
                  product={product}
                  imagePath={imagePath}
                  activeImage={activeImage}
                  setActiveImage={setActiveImage}
                />

                {/* Main info */}
                <div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Badge className={product.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                      {product.status ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge className="bg-indigo-100 text-indigo-700">
                      {productTypes.find((v) => v.value === product.product_type)?.label}
                    </Badge>
                    {product.is_best_seller && <Badge className="bg-amber-100 text-amber-700">Best Seller</Badge>}
                    {product.is_top_rated && <Badge className="bg-sky-100 text-sky-700">Top Rated</Badge>}
                  </div>

                  <h2 className="text-[28px] font-semibold text-gray-900 break-words">{product.name}</h2>

                  <p className="text-gray-500 mt-1">
                    {[product.parent_category_id, product.sub_category_id, product.sub_sub_category_id]
                      .map((v) => v?.name || 'N/A')
                      .join(' / ')}
                  </p>

                  <div className="flex items-baseline gap-3 mt-4">
                    <span className="text-[26px] font-semibold text-indigo-600">
                      ₹{product.sale_price.toLocaleString('en-IN')}
                    </span>
                    {product.actual_price > product.sale_price && (
                      <span className="text-lg text-gray-500 line-through">
                        ₹{product.actual_price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mt-4 whitespace-pre-line break-words">{product.short_description}</p>

                  <dl className="mt-6 border-t border-slate-200">
                    <DetailRow label="Code">{product.code}</DetailRow>
                    <DetailRow label="Materials">
                      {product.material_id.map((v) => v.name).join(', ') || 'N/A'}
                    </DetailRow>
                    <DetailRow label="Colors">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {product.color_id.map((v) => (
                          <span key={v._id} className="inline-flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border border-slate-300"
                              style={{ backgroundColor: v.code }}
                            ></span>
                            {v.name}
                          </span>
                        ))}
                        {product.color_id.length === 0 && 'N/A'}
                      </div>
                    </DetailRow>
                    <DetailRow label="Dimension">{product.dimension}</DetailRow>
                    <DetailRow label="Estimated Delivery">{product.estimated_delivery_days}</DetailRow>
                    <DetailRow label="Order">{product.order}</DetailRow>
                    <DetailRow label="Created At">{new Date(product.created_at).toLocaleString('en-IN')}</DetailRow>
                    <DetailRow label="Updated At">{new Date(product.updated_at).toLocaleString('en-IN')}</DetailRow>
                  </dl>
                </div>

              </div>

              {/* Long description */}
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h3 className="text-[20px] font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-line break-words">{product.long_description}</p>
              </div>
            </>
          )}

        </div>
      </div>
    </section>
  )
}

function ProductImages({ product, imagePath, activeImage, setActiveImage }) {
  const images = [product.image, ...product.images].filter(Boolean);

  if (images.length === 0) {
    return (
      <div className="h-[420px] rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-gray-500">
        No Image
      </div>
    )
  }

  return (
    <div>
      <div className="h-[420px] rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
        <img
          src={imagePath + activeImage}
          alt={product.name}
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-wrap gap-3 mt-4">
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            onClick={() => setActiveImage(image)}
            aria-label={`Show image ${index + 1}`}
            className={`w-20 h-20 rounded-lg border-2 overflow-hidden cursor-pointer
            ${image === activeImage ? 'border-indigo-600' : 'border-slate-200 hover:border-indigo-300'}`}
          >
            <img src={imagePath + image} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}

function Badge({ className, children }) {
  return <span className={`px-3 py-1 rounded-full text-sm font-medium ${className}`}>{children}</span>
}

function DetailRow({ label, children }) {
  return (
    <div className="flex gap-4 py-2.5 border-b border-slate-200">
      <dt className="w-[160px] shrink-0 font-medium text-gray-900">{label}</dt>
      <dd className="text-gray-700 min-w-0 break-words">{children}</dd>
    </div>
  )
}
