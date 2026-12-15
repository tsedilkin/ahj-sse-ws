const createRequest = async (options = {}) => {
  const {
    url = '',
    method = 'GET',
    data = null,
    headers = {},
  } = options;

  const fetchOptions = {
    method,
    headers: { ...headers },
  };

  if (data !== null && data !== undefined) {
    fetchOptions.headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(data);
  }

  const response = await fetch(url, fetchOptions);
  const text = await response.text();
  let body = null;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch (e) {
      body = text;
    }
  }

  if (!response.ok) {
    const message =
      (body && body.message) || `Ошибка запроса: HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return body;
};

export default createRequest;
