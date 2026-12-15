import { useCallback, useEffect, useRef, useState } from 'react';
import { ISettings } from '../settings';
import { ICatalogueListResponse } from '../utils/catalog';
import { fetchListFromCatalogue } from '../utils/catalog';

export function useCatalogueList<T>({
  settings,
  initialPath,
  getAllPages
}: {
  settings: ISettings;
  initialPath: string;
  getAllPages?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [url, setUrl] = useState<string | null>(
    settings.catalogueServiceUrl
      ? `${settings.catalogueServiceUrl}/${initialPath}`
      : null
  );

  useEffect(() => {
    settings.catalogueServiceUrl &&
      setUrl(`${settings.catalogueServiceUrl}/${initialPath}`);
  }, [settings.catalogueServiceUrl]);

  const [response, setResponse] = useState<ICatalogueListResponse<T>>({
    count: 0,
    next: null,
    previous: null,
    results: []
  });

  const latestRequestId = useRef(0);

  const fetchResponse = useCallback(() => {
    const requestId = ++latestRequestId.current;
    const isLatest = () => requestId === latestRequestId.current;
    setErrorMessage(null);
    setLoading(true);
    if (url) {
      fetchListFromCatalogue<T>(url, getAllPages)
        .then(resp => {
          isLatest() && setResponse(resp);
        })
        .catch(error => {
          if (!isLatest()) {
            return;
          }
          const msg = `Error listing items: ${String(error)}`;
          console.error(msg);
          setErrorMessage(msg);
        })
        .finally(() => {
          isLatest() && setLoading(false);
        });
    }
  }, [url]);

  useEffect(() => fetchResponse(), [fetchResponse]);

  return {
    url,
    setUrl,
    loading,
    setLoading,
    errorMessage,
    setErrorMessage,
    fetchResponse,
    response
  };
}
