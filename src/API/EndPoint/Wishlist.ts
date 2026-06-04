import axiosInstance from "../Interceptor/axiosInstance";


export const AddTo__Wishlist = async (editionId: string) => {
  const response = await axiosInstance.post(`/api/v1/wishlist`, {
    editionId,
  });
  return response.data;
};

export const get__AllWishlistBooks = async () => {
  const response = await axiosInstance.get(`/api/v1/wishlist`);
  return response.data;
};

export const Remove__WishlistBooks = async (wishlistId: string) => {
  const response = await axiosInstance.delete(`/api/v1/wishlist/${wishlistId}`);
  return response.data;
};

export const get__BookEditions = async (bookId: string) => {
  const response = await axiosInstance.get(`/api/v1/book/allEdition/${bookId}`);
  return response.data;
};