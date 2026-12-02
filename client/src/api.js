const request = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
};

export const getFeeds = () => request('/api/feeds');
export const getChart = (key, hours) => request(`/api/feeds/${key}/chart?hours=${hours}`);
export const getData = (key, limit = 50) => request(`/api/feeds/${key}/data?limit=${limit}`);
export const getActivity = () => request('/api/activity');
