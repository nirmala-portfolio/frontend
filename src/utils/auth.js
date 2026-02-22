export const getAuthHeaders = (auth) => ({
  headers: {
    Authorization: `Bearer ${auth?.token || ""}`,
  },
});
