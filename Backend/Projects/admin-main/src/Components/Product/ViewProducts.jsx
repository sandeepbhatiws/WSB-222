import React, { useEffect, useState } from "react";
import { FaFilter } from "react-icons/fa";
import { MdOutlineClose } from "react-icons/md";
import { Link } from "react-router-dom";
import { TbListDetails } from "react-icons/tb";
import iziToast from "izitoast";
import Select from "react-select";
import axios from 'axios';
import ResponsivePagination from 'react-responsive-pagination';
import 'react-responsive-pagination/themes/classic-light-dark.css';
import useProductOptions from './useProductOptions';

const limit = 15;

const emptyFilter = {
  name: '',
  parent_category_id: '',
  sub_category_id: '',
  sub_sub_category_id: '',
  materials: [],
  colors: [],
  price_from: '',
  price_to: '',
};

export default function ViewProducts() {
  const [openFilter, setOpenFilter] = useState(false);
  const [filterForm, setFilterForm] = useState(emptyFilter); // Values of the filter inputs
  const [filterData, setFilterData] = useState(emptyFilter); // Values which are applied on the list
  const [products, setProducts] = useState([]);
  const [imagePath, setImagePath] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState([]);
  const [apiStatus, setApiStatus] = useState(true);

  const parentCategories = useProductOptions('parent-categories');
  const subCategories = useProductOptions('sub-categories', {
    parent_category_id: filterForm.parent_category_id
  }, filterForm.parent_category_id !== '');
  const subSubCategories = useProductOptions('sub-sub-categories', {
    parent_category_id: filterForm.parent_category_id,
    sub_category_id: filterForm.sub_category_id
  }, filterForm.sub_category_id !== '');
  const materialOptions = useProductOptions('materials');
  const colorOptions = useProductOptions('colors');

  useEffect(() => {
    // While searching, only the response of the latest request should be shown
    let ignore = false;

    axios.post(`${import.meta.env.VITE_API_URL}products/view`, {
      name: filterData.name,
      parent_category_id: filterData.parent_category_id,
      sub_category_id: filterData.sub_category_id,
      sub_sub_category_id: filterData.sub_sub_category_id,
      material_id: filterData.materials.length > 0 ? filterData.materials.map((v) => v.value) : '',
      color_id: filterData.colors.length > 0 ? filterData.colors.map((v) => v.value) : '',
      price_from: filterData.price_from,
      price_to: filterData.price_to,
      page: currentPage,
      limit: limit,
    })
      .then((result) => {
        if (ignore) return;

        if (result.data._status) {
          setProducts(result.data._data);
          setImagePath(result.data._image_url);
          setTotalPages(result.data._paginate.total_pages);
        } else {
          // _error is sent only when the API fails, not when the list is empty
          if (result.data._error) {
            iziToast.error({
              title: "Error",
              message: result.data._message,
              position: "topRight",
            });
          }
          setProducts([]);
          setTotalPages(0);
        }
      })
      .catch(() => {
        if (ignore) return;

        iziToast.error({
          title: "Error",
          message: "Something went wrong.",
          position: "topRight",
        });
      })

    return () => {
      ignore = true;
    }
  }, [filterData, currentPage, apiStatus])

  const updateList = (filters) => {
    setFilterData(filters);
    setCurrentPage(1);
    setSelectedRecord([]);
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...filterForm, [name]: value };

    if (name === 'parent_category_id') {
      updated.sub_category_id = '';
      updated.sub_sub_category_id = '';
    }

    if (name === 'sub_category_id') {
      updated.sub_sub_category_id = '';
    }

    setFilterForm(updated);

    // Search by name while typing, other filters are applied with the Apply button
    if (name === 'name') {
      updateList({ ...filterData, name: value });
    }
  }

  const applyFilter = (e) => {
    e.preventDefault();

    if (filterForm.price_from && filterForm.price_to && Number(filterForm.price_from) > Number(filterForm.price_to)) {
      iziToast.error({
        title: "Error",
        message: "Price from should not be greater than price to.",
        position: "topRight",
      });
      return;
    }

    updateList(filterForm);
  };

  const clearFilter = () => {
    setFilterForm(emptyFilter);
    updateList(emptyFilter);
  };

  const changePage = (page) => {
    setCurrentPage(page);
    setSelectedRecord([]);
  }

  const SingleCheckSelect = (id) => {
    if (selectedRecord.includes(id)) {
      setSelectedRecord(selectedRecord.filter((v) => v !== id));
    } else {
      setSelectedRecord([...selectedRecord, id]);
    }
  };

  const allSelected = products.length > 0 && selectedRecord.length === products.length;

  const selectAllRecords = () => {
    setSelectedRecord(allSelected ? [] : products.map((v) => v._id));
  }

  // Common for change status and delete
  const updateRecords = (endPoint) => {
    axios.post(`${import.meta.env.VITE_API_URL}products/${endPoint}`, {
      id: selectedRecord,
    })
      .then((result) => {
        if (result.data._status) {
          setApiStatus(!apiStatus);
          setSelectedRecord([]);

          if (endPoint === 'delete') {
            setCurrentPage(1);
          }

          iziToast.success({
            title: "Success",
            message: result.data._message,
            position: "topRight",
          });
        } else {
          iziToast.error({
            title: "Error",
            message: result.data._message,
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
  }

  const deleteRecords = () => {
    iziToast.question({
      timeout: 20000,
      close: true,
      overlay: true,
      displayMode: "once",
      id: "delete-confirm",
      zindex: 999999,
      title: "Confirm Delete",
      message: "Do you really want to delete selected products? This action cannot be undone.",
      position: "center",
      buttons: [
        [
          "<button><b>YES, Delete</b></button>",
          function (instance, toast) {
            updateRecords('delete');
            instance.hide({ transitionOut: "fadeOut" }, toast);
          },
          true,
        ],
        [
          "<button>Cancel</button>",
          function (instance, toast) {
            instance.hide({ transitionOut: "fadeOut" }, toast);
          },
        ],
      ],
    });
  };

  const inputClass = `text-[17px] border border-slate-300 rounded-lg bg-white
    focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500
    disabled:bg-slate-100 disabled:cursor-not-allowed block w-full py-2.5 px-3`;

  // The filter box hides its overflow, so the dropdown menu is opened in the body
  const multiSelectProps = {
    isMulti: true,
    menuPortalTarget: document.body,
    styles: {
      control: (base) => ({ ...base, minHeight: 48, borderRadius: 8 }),
      menuPortal: (base) => ({ ...base, zIndex: 99 }),
    },
  };

  return (
    <section className="w-full">

      {/* Breadcrumb */}
      <nav className="flex border-b bg-white px-6 py-3 shadow-sm">
        <ol className="inline-flex items-center space-x-2 text-gray-600">
          <li><Link to="/dashboard" className="text-md font-medium hover:text-indigo-600">Home</Link></li>
          <li>/</li>
          <li><Link to="/product/view" className="text-md font-medium hover:text-indigo-600">Product</Link></li>
          <li>/</li>
          <li className="text-md font-medium text-gray-900">View Product</li>
        </ol>
      </nav>

      {/* FILTER */}
      <div
        className={`px-4 overflow-hidden transition-all duration-300 ease-out
        ${openFilter ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0 invisible"}`}
      >
        <form
          onSubmit={applyFilter}
          className="py-4 relative px-6 mt-4 rounded-lg border border-slate-200 w-full bg-white shadow-sm"
        >
          <button
            type="button"
            onClick={() => setOpenFilter(false)}
            aria-label="Close filter"
            className="absolute right-4 top-4 text-[28px] text-gray-600 hover:text-black cursor-pointer"
          >
            <MdOutlineClose />
          </button>

          <p className="font-semibold py-2 text-[20px]">Filter</p>

          {/* Name */}
          <div className="mb-5">
            <label htmlFor="filter_name" className="block mb-2 font-medium text-gray-700">Product Name</label>
            <input
              id="filter_name"
              type="text"
              name="name"
              value={filterForm.name}
              onChange={handleFilterChange}
              autoComplete="off"
              placeholder="Search by product name"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6">

            {/* Parent Category */}
            <div className="mb-5">
              <label htmlFor="filter_parent" className="block mb-2 font-medium text-gray-700">Parent Category</label>
              <select
                id="filter_parent"
                name="parent_category_id"
                value={filterForm.parent_category_id}
                onChange={handleFilterChange}
                className={inputClass}
              >
                <option value="">All Parent Categories</option>
                {parentCategories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
              </select>
            </div>

            {/* Sub Category */}
            <div className="mb-5">
              <label htmlFor="filter_sub" className="block mb-2 font-medium text-gray-700">Sub Category</label>
              <select
                id="filter_sub"
                name="sub_category_id"
                value={filterForm.sub_category_id}
                onChange={handleFilterChange}
                disabled={!filterForm.parent_category_id}
                className={inputClass}
              >
                <option value="">All Sub Categories</option>
                {subCategories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
              </select>
            </div>

            {/* Sub Sub Category */}
            <div className="mb-5">
              <label htmlFor="filter_sub_sub" className="block mb-2 font-medium text-gray-700">Sub Sub Category</label>
              <select
                id="filter_sub_sub"
                name="sub_sub_category_id"
                value={filterForm.sub_sub_category_id}
                onChange={handleFilterChange}
                disabled={!filterForm.sub_category_id}
                className={inputClass}
              >
                <option value="">All Sub Sub Categories</option>
                {subSubCategories.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
              </select>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-6">

            <div className="mb-5">
              <label htmlFor="filter_materials" className="block mb-2 font-medium text-gray-700">Materials</label>
              <Select
                {...multiSelectProps}
                inputId="filter_materials"
                options={materialOptions}
                value={filterForm.materials}
                onChange={(value) => setFilterForm({ ...filterForm, materials: value })}
              />
            </div>

            <div className="mb-5">
              <label htmlFor="filter_colors" className="block mb-2 font-medium text-gray-700">Colors</label>
              <Select
                {...multiSelectProps}
                inputId="filter_colors"
                options={colorOptions}
                value={filterForm.colors}
                onChange={(value) => setFilterForm({ ...filterForm, colors: value })}
              />
            </div>

            <div className="mb-5">
              <label htmlFor="filter_price_from" className="block mb-2 font-medium text-gray-700">Price From</label>
              <input
                id="filter_price_from"
                type="number"
                name="price_from"
                min={0}
                value={filterForm.price_from}
                onChange={handleFilterChange}
                placeholder="Enter price"
                className={inputClass}
              />
            </div>

            <div className="mb-5">
              <label htmlFor="filter_price_to" className="block mb-2 font-medium text-gray-700">Price To</label>
              <input
                id="filter_price_to"
                type="number"
                name="price_to"
                min={0}
                value={filterForm.price_to}
                onChange={handleFilterChange}
                placeholder="Enter price"
                className={inputClass}
              />
            </div>

          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={clearFilter}
              className="text-white bg-slate-500 hover:bg-slate-600 px-6 py-2.5 rounded-lg transition-all"
            >
              Clear
            </button>

            <button
              type="submit"
              className="text-white bg-indigo-600 hover:bg-indigo-700 px-6 py-2.5 rounded-lg
              shadow-sm transition-all focus:ring-4 focus:ring-indigo-300"
            >
              Apply
            </button>
          </div>
        </form>
      </div>

      {/* MAIN */}
      <div className="p-4">

        {/* Header */}
        <div className="bg-slate-100 flex justify-between items-center py-3 px-4 rounded-t-md border border-slate-300">
          <div className="text-[26px] font-semibold">View Product</div>

          <div className="flex gap-3 items-center">

            {/* Filter */}
            <button
              onClick={() => setOpenFilter(!openFilter)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200
              text-slate-700 px-4 py-2 rounded-lg text-sm border border-slate-300 transition-all"
            >
              <FaFilter /> Filter
            </button>

            {/* Delete */}
            <button
              onClick={deleteRecords}
              disabled={selectedRecord.length === 0}
              className="text-white disabled:bg-slate-400 disabled:cursor-not-allowed
              bg-indigo-600 hover:bg-indigo-700 text-sm px-5 py-2.5 rounded-lg shadow-sm transition-all"
            >
              Delete All
            </button>

            {/* Status */}
            <button
              onClick={() => updateRecords('change-status')}
              disabled={selectedRecord.length === 0}
              className="text-white disabled:bg-slate-400 disabled:cursor-not-allowed
              bg-indigo-600 hover:bg-indigo-700 text-sm px-5 py-2.5 rounded-lg shadow-sm transition-all"
            >
              Change Status
            </button>

          </div>
        </div>

        {/* TABLE */}
        <div className="border border-t-0 rounded-b-md border-slate-300 mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-gray-700">

              <thead className="text-sm uppercase bg-gray-50 border-b">
                <tr>
                  <th className="px-2 w-[100px] py-3 whitespace-nowrap">
                    <input
                      type="checkbox"
                      aria-label="Select all products"
                      checked={allSelected}
                      onChange={selectAllRecords}
                      className="mr-2 w-4 h-4 cursor-pointer text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    Select
                  </th>
                  <th className="px-2 w-[60px] py-3">S. No.</th>
                  <th className="px-2 py-3">Name</th>
                  <th className="px-2 py-3">Parent Category</th>
                  <th className="px-2 py-3">Sub Category</th>
                  <th className="px-2 py-3">Sub Sub Category</th>
                  <th className="px-2 w-[100px] py-3">Thumbnail</th>
                  <th className="px-2 w-[100px] py-3">Price</th>
                  <th className="px-2 w-[50px] py-3">Order</th>
                  <th className="px-2 w-[100px] py-3">Status</th>
                  <th className="px-2 w-[100px] py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((v, i) => (
                  <tr key={v._id} className="bg-white border-b">
                    <td className="px-2 py-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${v.name}`}
                        checked={selectedRecord.includes(v._id)}
                        onChange={() => SingleCheckSelect(v._id)}
                        className="w-4 h-4 text-indigo-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-2 py-4">{(currentPage - 1) * limit + i + 1}</td>
                    <td className="px-2 py-4">{v.name}</td>
                    <td className="px-2 py-4">{v.parent_category_id?.name || 'N/A'}</td>
                    <td className="px-2 py-4">{v.sub_category_id?.name || 'N/A'}</td>
                    <td className="px-2 py-4">{v.sub_sub_category_id?.name || 'N/A'}</td>
                    <td className="px-2 py-4">
                      {v.image
                        ? <img className="w-[50px] h-[50px] object-cover rounded" src={imagePath + v.image} alt={v.name} />
                        : 'N/A'}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap">
                      ₹{v.sale_price.toLocaleString('en-IN')}
                      {v.actual_price > v.sale_price && (
                        <span className="block text-sm text-gray-500 line-through">
                          ₹{v.actual_price.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-4">{v.order}</td>
                    <td className={`px-2 py-4 font-semibold ${v.status ? 'text-green-600' : 'text-red-600'}`}>
                      {v.status ? 'Active' : 'Inactive'}
                    </td>
                    <td className="px-2 py-4">
                      <div className="flex items-center gap-3">
                        <Link to={`/product/details/${v._id}`} title="View Details" aria-label={`View details of ${v.name}`}>
                          <TbListDetails className="text-xl text-indigo-600" />
                        </Link>
                        <Link to={`/product/edit/${v._id}`} title="Edit" aria-label={`Edit ${v.name}`}>
                          <svg fill="gold" className="w-5 h-5" viewBox="0 0 512 512">
                            <path d="M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L437.7 172.3 339.7 74.3 172.4 241.7z"></path>
                          </svg>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr className="bg-white border-b">
                    <td className="px-2 py-4 text-center" colSpan={11}>No Record Found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ResponsivePagination
          current={currentPage}
          total={totalPages}
          onPageChange={changePage}
        />

      </div>
    </section>
  );
}
