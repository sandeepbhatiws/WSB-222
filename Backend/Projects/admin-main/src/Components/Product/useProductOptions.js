import { useEffect, useState } from 'react'
import iziToast from "izitoast";
import axios from 'axios';

const emptyOptions = [];

// Loads the data of one dropdown, for example : useProductOptions('sub-categories', { parent_category_id : id })
// Pass enabled = false when the dropdown should stay empty (parent is not selected yet)
export default function useProductOptions(endPoint, body = {}, enabled = true) {
  const [result, setResult] = useState({ key: '', options: emptyOptions });

  // It changes only when the request changes, so the API is not called on every render
  const requestBody = JSON.stringify(body);
  const key = `${endPoint}-${requestBody}`;

  useEffect(() => {
    if (!enabled) return;

    // An old response should not replace the options of a new request
    let ignore = false;

    axios.post(`${import.meta.env.VITE_API_URL}products/${endPoint}`, JSON.parse(requestBody))
      .then((response) => {
        if (!ignore) {
          setResult({
            key: key,
            options: response.data._data.map((v) => ({ value: v._id, label: v.name }))
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          iziToast.error({
            title: "Error",
            message: "Something went wrong.",
            position: "topRight",
          });
        }
      })

    return () => {
      ignore = true;
    }
  }, [endPoint, requestBody, key, enabled])

  return enabled && result.key === key ? result.options : emptyOptions;
}
