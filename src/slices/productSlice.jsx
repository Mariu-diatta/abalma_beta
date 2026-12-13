
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/Axios";
import { API_ENDPOINTS } from "../services/apiEndpoints";

export const fetchProducts = createAsyncThunk(
    "products/fetchProducts",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get(
                API_ENDPOINTS.PRODUCTS.DEFAULT_LIST
            );

            return Array.isArray(response.data)
                ? response.data
                : response.data?.results || [];

        } catch (error) {
            return rejectWithValue(
                error.response?.data || "Erreur de chargement"
            );
        }
    },
    {
        condition: (_, { getState }) => {
            const { products } = getState();

            // Éviter les requêtes simultanées
            if (products.loading) return false;

            // Ne pas recharger si les données sont déjà présentes
            if (products.items.length > 0) return false;
        }
    }
);

const productSlice = createSlice({
    name: "products",

    initialState: {
        items: [],
        categoryItems:[],
        productOwners: [],
        loading: false,
        error: null,
        lastFetched: null,
    },

    reducers: {

         setProducts: (state, action) => {
            state.items = action.payload;

            const owners = {};

            state.items.forEach((product) => {
                const owner = product?.fournisseur;

                if (owner?.id) {
                    owners[owner.id] = owner;
                }
            });

            state.productOwners = Object.values(owners);
        },
        updateSellers : (state,action) => {
            state.productOwners=action.payload
        },
        clearProducts: (state) => {
            state.items = [];
            state.lastFetched = null;
        },
        productsCategory:(state, action) => {
            state.categoryItems=action.payload
            const owners = {};
            state.categoryItems.forEach((product) => {
                const owner = product?.fournisseur;
                if (owner?.id) {
                    owners[owner.id] = owner;
                    }
                }
            );
            state.productOwners = Object.values(owners);
        },
        updateProduct: (state, action) => {
            const index = state.items.findIndex(
                p => p.id === action.payload.id
            );

            if (index !== -1) {
                state.items[index] = {
                    ...state.items[index],
                    ...action.payload,
                };
            }
        },

        removeProduct: (state, action) => {
            state.items = state.items.filter(
                p => p.id !== action.payload
            );
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
                state.lastFetched = Date.now();
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const {
    setProducts,
    clearProducts,
    updateProduct,
    removeProduct,
    productsCategory
} = productSlice.actions;

export default productSlice.reducer;
