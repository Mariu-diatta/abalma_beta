
import React, {
    useEffect,
    useState,
    useRef,
    useCallback,
    useMemo
} from 'react';

import { useSelector, useDispatch } from 'react-redux';

import {
    updateSelectedProduct,
    updateNumberProduct
} from '../slices/cartSlice';

import api from '../services/Axios';
import { API_ENDPOINTS } from "../services/apiEndpoints";

import ModalViewProduct from '../pages/ProductViewsDetails';
import LoadingCard from '../components/LoardingSpin';

import {
    CONSTANTS,
    removeAccents,
    translateCategory,
    extractResults
} from '../utils';

import SearchBar from '../components/BtnSearchWithFilter';
import ScrollableButtonsCategoryProducts from './ScrollCategoryButtons';
import ListProductByCategory from './ListProductCategory';
import NoContentComp from '../components/NoContentComp';

import { useTranslation } from 'react-i18next';
import PaginationProduit from './PaginationProduit';


const DEFAULT_ACTIVE_CATEGORY = CONSTANTS.ALL;


// ======================================================
// 1. NORMALISATION DES PARAMETRES
// ======================================================

const normalizeSearchQuery = (query) => {

    if (typeof query !== 'string') return '';

    const value = query.trim();

    if (!value || value.toLowerCase() === String(CONSTANTS.ALL).toLowerCase()) {
        return '';
    }

    return value;
};


const normalizeCategory = (category) => {

    const value = String(category ?? DEFAULT_ACTIVE_CATEGORY)
        .replaceAll('_', ' ');

    const translated = translateCategory(value);

    return removeAccents(translated ?? '')
        .toLowerCase()
        .trim();
};


// ======================================================
// 2. RESOLUTION DE LA REQUETE API
// ======================================================

const resolveProductsRequest = ({ category, searchQuery }) => {

    const query = normalizeSearchQuery(searchQuery);

    // Priorité à la recherche
    if (query) {

        return {
            url: API_ENDPOINTS.PRODUCTS.FILTER_SEARCH(query),
            params: {}
        };
    }

    const cleanCategory = normalizeCategory(category);

    const defaultCategory = normalizeCategory(DEFAULT_ACTIVE_CATEGORY);

    const isDefaultCategory =
        !cleanCategory || cleanCategory === defaultCategory;

    return {
        url: isDefaultCategory
            ? API_ENDPOINTS.PRODUCTS.DEFAULT_LIST
            : API_ENDPOINTS.PRODUCTS.FILTER,

        params: isDefaultCategory
            ? {}
            : { product_categorie: cleanCategory }
    };
};


// ======================================================
// 3. FILTRAGE DES PRODUITS
// ======================================================

const filterAvailableProducts = (response) => {

    const results = extractResults(response);

    return results.filter(item =>
        Number(item?.quantity_product) > 0
    );
};


// ======================================================
// 4. COMPOSANT PRINCIPAL
// ======================================================

const SectionCard = ({ children, className = '' }) => (

    <div className={`bg-white/90 backdrop-blur border border-slate-200/70 shadow-md shadow-slate-200/50 rounded-2xl transition-shadow hover:shadow-lg ${className}`}>

        {children}

    </div>
);


const GridLayoutProduct = () => {

    const dispatch = useDispatch();

    const { t } = useTranslation();

    // --------------------------------------------------
    // REDUX : données globales
    // --------------------------------------------------

    const cartItems = useSelector(state => state?.cart?.items);

    const currentUser = useSelector(state => state?.auth?.user);

    const categorySelectedData = useSelector(
        state => state?.navigate?.categorySelectedOnSearch
    );

    const [isButtonOver, setIsButtonOver] = useState(DEFAULT_ACTIVE_CATEGORY);

    // --------------------------------------------------
    // ETATS LOCAUX
    // --------------------------------------------------

    const [activeButtonCategory, setActiveButtonCategory] =
        useState(DEFAULT_ACTIVE_CATEGORY);

    // SOURCE UNIQUE DE VERITE DES PRODUITS
    const [products, setProducts] = useState([]);

    const [nextPage, setNextPage] = useState(null);

    const [loading, setLoading] = useState(false);

    const [owners, setOwners] = useState({});

    const [modalData, setModalData] = useState(null);


    // --------------------------------------------------
    // REFERENCES DE SYNCHRONISATION
    // --------------------------------------------------

    const loadingRef = useRef(false);

    const nextPageRef = useRef(null);

    const paginationControllerRef = useRef(null);

    const requestIdRef = useRef(0);

    const sentinelRef = useRef(null);


    // --------------------------------------------------
    // DONNEES DERIVEES
    // --------------------------------------------------

    const searchQuery = normalizeSearchQuery(
        categorySelectedData?.query
    );

    const isCurrentUserConnected = Boolean(
        currentUser?.is_connected
    );

    // On ne supprime plus les produits sans image.
    const isProductListEmpty = products.length === 0;


    // --------------------------------------------------
    // IDENTIFIANT DE LA REQUETE
    // --------------------------------------------------

    const requestConfig = useMemo(() => {

        return resolveProductsRequest({
            category: activeButtonCategory,
            searchQuery
        });

    }, [activeButtonCategory, searchQuery]);


    // --------------------------------------------------
    // GESTION MODALE
    // --------------------------------------------------

    const openModal = useCallback((item) => {

        setModalData(item);

    }, []);


    const closeModal = useCallback(() => {

        setModalData(null);

    }, []);


    useEffect(() => {

        dispatch(updateSelectedProduct(modalData));

    }, [dispatch, modalData]);


    // --------------------------------------------------
    // RECUPERATION DES FOURNISSEURS
    // --------------------------------------------------

    const fetchOwnersFor = useCallback(async (productList) => {

        const uniqueOwnerIds = [
            ...new Set(
                productList
                    .map(product => product?.fournisseur?.id)
                    .filter(id => id != null)
            )
        ];

        if (uniqueOwnerIds.length === 0) return;

        // Evite de récupérer les fournisseurs déjà présents.
        const responses = await Promise.all(

            uniqueOwnerIds.map(async id => {

                try {

                    const response = await api.get(
                        API_ENDPOINTS.CLIENTS.DETAIL(id)
                    );

                    return {
                        id,
                        data: response.data
                    };

                } catch {

                    return {
                        id,
                        data: null
                    };
                }

            })

        );

        setOwners(previous => {

            const updated = { ...previous };

            responses.forEach(({ id, data }) => {

                if (data) {
                    updated[id] = data;
                }

            });

            return updated;

        });

    }, []);


    // ==================================================
    // 5. CHARGEMENT PRINCIPAL DES PRODUITS
    // ==================================================

    useEffect(() => {

        const controller = new AbortController();

        // Identifiant unique pour identifier la requête courante.
        const requestId = ++requestIdRef.current;

        // Annule un éventuel chargement de page précédente.
        paginationControllerRef.current?.abort();

        loadingRef.current = true;

        setLoading(true);

        // Réinitialisation de la pagination.
        nextPageRef.current = null;

        setNextPage(null);

        // Réinitialisation de la liste lors d'une nouvelle recherche.
        setProducts([]);

        const fetchProducts = async () => {

            try {

                const { data: response } = await api.get(
                    requestConfig.url,
                    {
                        params: requestConfig.params,
                        signal: controller.signal
                    }
                );

                // Ignore une ancienne réponse.
                if (requestId !== requestIdRef.current) return;

                const filtered = filterAvailableProducts(response);

                // UNIQUE mise à jour de la liste principale.
                setProducts(filtered);

                // Synchronisation de la pagination.
                const next = response?.next ?? null;

                nextPageRef.current = next;

                setNextPage(next);

                // UNIQUE source de mise à jour du compteur global.
                dispatch(
                    updateNumberProduct(response?.count ?? filtered.length)
                );

                // Récupération complémentaire des fournisseurs.
                fetchOwnersFor(filtered);

            } catch (error) {

                if (controller.signal.aborted) return;

                if (requestId !== requestIdRef.current) return;

                console.error(
                    'Erreur récupération des produits :',
                    error
                );

                setProducts([]);

                nextPageRef.current = null;

                setNextPage(null);

                dispatch(updateNumberProduct(0));

            } finally {

                if (requestId === requestIdRef.current) {

                    loadingRef.current = false;

                    setLoading(false);

                }

            }

        };

        fetchProducts();

        return () => {

            controller.abort();

        };

    }, [
        requestConfig,
        dispatch,
        fetchOwnersFor
    ]);


    // ==================================================
    // 6. PAGINATION / SCROLL INFINI
    // ==================================================

    const loadMoreProducts = useCallback(async () => {

        // Protection contre les appels multiples.
        if (
            loadingRef.current ||
            !nextPageRef.current
        ) {
            return;
        }

        const currentPage = nextPageRef.current;

        const requestId = requestIdRef.current;

        const controller = new AbortController();

        paginationControllerRef.current = controller;

        loadingRef.current = true;

        setLoading(true);

        try {

            const { data: response } = await api.get(
                currentPage,
                {
                    signal: controller.signal
                }
            );

            // Vérifie que la recherche n'a pas changé.
            if (requestId !== requestIdRef.current) return;

            const filtered = filterAvailableProducts(response);

            // Fusion sans doublons.
            setProducts(previous => {

                const existingIds = new Set(
                    previous.map(item => item.id)
                );

                const newProducts = filtered.filter(
                    item => !existingIds.has(item.id)
                );

                return [...previous, ...newProducts];

            });

            const next = response?.next ?? null;

            nextPageRef.current = next;

            setNextPage(next);

            fetchOwnersFor(filtered);

        } catch (error) {

            if (!controller.signal.aborted) {

                console.error(
                    'Erreur pagination produits :',
                    error
                );

            }

        } finally {

            if (requestId === requestIdRef.current) {

                loadingRef.current = false;

                setLoading(false);

            }

        }

    }, [fetchOwnersFor]);


    // ==================================================
    // 7. INTERSECTION OBSERVER
    // ==================================================

    useEffect(() => {

        const node = sentinelRef.current;

        if (!node) return;

        const observer = new IntersectionObserver(

            entries => {

                if (entries[0]?.isIntersecting) {

                    loadMoreProducts();

                }

            },

            {
                rootMargin: '800px'
            }

        );

        observer.observe(node);

        return () => {

            observer.disconnect();

        };

    }, [loadMoreProducts]);


    // ==================================================
    // 8. RENDU
    // ==================================================

    return (

        <div className="space-y-1 h-full py-[2dvh]">

            {isCurrentUserConnected && <SearchBar />}


            {/* CATEGORIES */}

            <ScrollableButtonsCategoryProducts

                setActiveCategory={setActiveButtonCategory}

                setActiveBtnOver={setIsButtonOver}

                // Les produits proviennent de la source principale.
                products={products}

                openModal={openModal}

                owners={owners}

            />


            {/* PAGINATION */}

            <section
                className={`${
                    isProductListEmpty
                        ? 'hidden'
                        : 'px-1 py-1'
                }`}
            >

                <SectionCard className="py-0.5">

                    <aside>

                        <PaginationProduit
                            products={products}
                        />

                    </aside>

                </SectionCard>

            </section>


            {/* LISTE PRINCIPALE */}

            <main className="h-full overflow-x-hidden">

                {loading && products.length === 0 ? (

                    <LoadingCard />

                ) : isProductListEmpty ? (

                    <div className="mbl-empty">

                        <div className="mbl-empty-icon">
                            📭
                        </div>

                        <NoContentComp
                            content={t('ListItemsFilterProduct.noProduct')}
                        />

                    </div>

                ) : (

                    <ListProductByCategory

                        filteredItems={products}

                        cartItems={cartItems}

                        owners={owners}

                        openModal={openModal}

                    />

                )}


                {/* SENTINELLE */}

                <div
                    ref={sentinelRef}
                    className="h-4 w-full"
                />


                {/* CHARGEMENT PAGE SUIVANTE */}

                {loading && products.length > 0 && (

                    <div className="flex justify-center py-6">

                        <LoadingCard />

                    </div>

                )}

            </main>


            {/* MODALE */}

            <ModalViewProduct

                isOpen={!!modalData}

                onClose={closeModal}

            />

        </div>

    );

};

export default GridLayoutProduct;
