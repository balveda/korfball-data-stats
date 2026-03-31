import { useEffect, useState } from "react";
export const API_URL = `http://localhost:5000`;
const useFetch = (url) => {
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fetchUrl = `${process.env.REACT_APP_SERVER_URL}${url}`;

  useEffect(() => {
    if (fetchUrl) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(fetchUrl);
          const json = await res.json();
          if (json.error) {
            throw new Error(json.error);
          }
          setResponse(json);
          setIsLoading(false);
        } catch (error) {
          setError(error);
        }
      };
      fetchData();
    }
  }, [fetchUrl]);
  return { response, error, isLoading };
};

export default useFetch;
