import React, { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";

import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
//import { addToCart, updateSelectedProduct } from "../slices/cartSlice";
import { X, ShoppingCart, Clock, Play, Pause } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PrintNumberStars from "../components/SystemStar";
import RendrePrixProduitMonnaie from "../features/ConvertCurrency";
import TextParagraphs from "../components/TextToParagraph";
import ProfilPopPov from "../features/PopovProfile";
//import api from "../services/Axios";
//import { API_ENDPOINTS } from "../services/apiEndpoints";
// Assets
import express_delivery from "../../src/assets/express-delivery_1981844.png";
import home_5657414 from "../../src/assets/home-address_12248895.png";
import pay_8331969 from "../../src/assets/pay_8331969.png";
import { getMediaUrl, getProducts } from "../utils";
import { addToCart, updateSelectedProduct } from "../slices/cartSlice";
import LikeButton from "../components/LikeButton";
import MapView from "../components/MapView";

const ProductDetailsSection = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const [selectedColor, setSelectedColor] = useState(null);
    const [index, setIndex] = useState(0);
    const product = useSelector(state => state.cart.selectedProductView);

    const variantsProduct = product?.variants || [];
    const medias = [
        ...variantsProduct.map(v => ({
            type: "image",
            url: v.image
        })),
        ...(product?.video
            ? [{
                type: "video",
                url: product.video
            }]
            : [])
    ];
    //const imageCurrentVariantImage = variantsProduct[index]?.image;

    // Logique d'affichage
    const handleAddToCart = () => dispatch(addToCart(product));
    const createdDate = new Date(product?.created);
    const isToday = createdDate.toDateString() === new Date().toDateString();
    const [sameProductCategory, setSameProductCategory] = useState([])
    const [mediaIndex, setMediaIndex] = useState(0);
    const [isMediaPaused, setIsMediaPaused] = useState(false);

    const videoRef = React.useRef(null);
    const resumeTimer = React.useRef(null);

    const mapPosition = useMemo(() => {
        try {
            const raw = product?.address;

            if (!raw) return { latitude: 48.8566, longitude: 2.3522 };

            const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;

            return {
                latitude: Number(parsed?.lat) || 48.8566,
                longitude: Number(parsed?.lon) || 2.3522,
            };
        } catch {
            return { latitude: 48.8566, longitude: 2.3522 };
        }
    }, [product?.address]);

    const pauseMediaSlider = () => {

        setIsMediaPaused(true);

        clearTimeout(resumeTimer.current);

        resumeTimer.current = setTimeout(() => {

            setIsMediaPaused(false);

        }, 10000); // reprend après 10 secondes

    };

    let adresse = "";

    try {
        adresse = JSON.parse(product?.address)?.adresse || "";
    } catch (error) {
        adresse = "";
    }

    const operations = [
        { logo: express_delivery, title: t("delivery"), value: product?.delivery },
        { logo: home_5657414, title: t("adress"), value: adresse },
        { logo: pay_8331969, title: t("paymentMethod"), value: product?.payment_method }
    ];

    const currentProductIndex = sameProductCategory.findIndex(
        p => p.id === product?.id
    );

    const goPrevProduct = () => {
        if (currentProductIndex <= 0) return;

        dispatch(
            updateSelectedProduct(
                sameProductCategory[currentProductIndex - 1]
            )
        );

        setMediaIndex(0);
        setIndex(0);
    };

    const goNextProduct = () => {
        if (currentProductIndex >= sameProductCategory.length - 1) return;

        dispatch(
            updateSelectedProduct(
                sameProductCategory[currentProductIndex + 1]
            )
        );

        setMediaIndex(0);
        setIndex(0);
    };

    useEffect(() => {

        if (isOpen) {

            document.body.style.overflow = "hidden";

        } else {

            document.body.style.overflow = "";

        }


        return () => {

            document.body.style.overflow = "";

        }


    }, [isOpen]);

    useEffect(
        () => {

            const fetchProducts = async () => {
                if (!product?.id) {
                    setSameProductCategory([]);
                    return;
                }
                try {
                    // passe le nom de catégorie (string) pour éviter les erreurs si c'est un objet
                    const cat = product?.categorie_product;
                    const { products } = await getProducts(cat);

                    setSameProductCategory(Array.isArray(products) ? products : []);

                } catch (error) {
                    console.error(error);
                    setSameProductCategory([]);
                }
            };

            fetchProducts();

        }, [product?.id, product?.categorie_product]
    )

    // ⚠️ Correction : il y avait deux useEffect quasi identiques qui faisaient
    // défiler mediaIndex en parallèle — l'un d'eux ignorait isMediaPaused, donc
    // le slider continuait à avancer même après un clic sur la photo/vidéo.
    // Un seul effect fait foi désormais, et respecte bien la pause.
    useEffect(() => {

        if (
            !isOpen ||
            medias.length <= 1 ||
            isMediaPaused
        ) return;


        const timer = setInterval(() => {

            setMediaIndex(prev =>
                prev === medias.length - 1
                    ? 0
                    : prev + 1
            );

        }, 5000);


        return () => clearInterval(timer);


    }, [
        isOpen,
        medias.length,
        isMediaPaused
    ]);

    if (!isOpen || !product?.id) return null;

    return createPortal(

        <div
            className="
                fixed
                inset-0
                z-[2147483647]
                flex
                items-center
                justify-center
                bg-slate-950/55
                backdrop-blur-[2px]
                pb-[30dvh]
            "
        >

            {/* Desktop */}
            <button
                onClick={goPrevProduct}
                disabled={currentProductIndex <= 0}
                className="
                                        hidden md:flex
                                        absolute
                                        left-3
                                        top-1/2
                                        -translate-y-1/2
                                        z-30
                                        w-11
                                        h-11
                                        rounded-full
                                        bg-white/95
                                        shadow-xl
                                        items-center
                                        justify-center
                                        disabled:opacity-30
                                    "
            >
                <ChevronLeft />
            </button>

            <button
                onClick={goNextProduct}
                disabled={currentProductIndex >= sameProductCategory.length - 1}
                className="
                                        hidden md:flex
                                        absolute
                                        right-3
                                        top-1/2
                                        -translate-y-1/2
                                        z-30
                                        w-11
                                        h-11
                                        rounded-full
                                        bg-white/95
                                        shadow-xl
                                        items-center
                                        justify-center
                                        disabled:opacity-30
                                    "
            >
                <ChevronRight />
            </button>


            {/* Overlay flouté pour un look premium */}
            <div
                className="absolute inset-0 backdrop-blur-[2px] transition-opacity"
                onClick={() => {
                    onClose();
                    setIndex(0);

                    if (videoRef.current) {
                        videoRef.current.pause();
                        videoRef.current.currentTime = 0;
                    }
                }}
            />

            {/* Modal */}
            <div className="scrollbor_hidden relative bg-white w-full m-auto md:w-[94vw] lg:w-[min(90vw,1100px)] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh] border border-slate-200">

                {/* Header Mobile / Close Button */}
                <button
                    onClick={() => {
                        onClose();
                        setIndex(0);

                        if (videoRef.current) {
                            videoRef.current.pause();
                            videoRef.current.currentTime = 0;
                        }
                    }}
                    className="absolute right-1 top-3 z-50 p-2 bg-white/80 backdrop-blur rounded-full shadow-lg text-slate-500 hover:text-slate-900 transition-all active:scale-90"
                    aria-label={t("close") || "Fermer"}
                >
                    <X size={20} />
                </button>

                <div className="overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbor_hidden">

                    <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 items-start">

                        {/* SECTION GAUCHE : VISUEL */}
                        <div className="space-y-3">

                            <div className="
                                    relative
                                    aspect-square
                                    rounded-xl
                                    bg-slate-50
                                    border
                                    border-slate-200
                                    overflow-hidden
                                    group
                                ">

                                {/* Indicateur d'état du défilement automatique */}
                                {medias.length > 1 && (
                                    <div
                                        className={`
                                            absolute top-3 left-3 z-10
                                            flex items-center gap-1.5
                                            px-2.5 py-1 rounded-full
                                            text-[10px] font-semibold uppercase tracking-wide
                                            backdrop-blur-md transition-colors duration-300
                                            ${isMediaPaused
                                                ? "bg-white/95 text-slate-600"
                                                : "bg-[#007782]/90 text-white"}
                                        `}
                                    >
                                        {isMediaPaused ? (
                                            <>
                                                <Pause size={11} />
                                                {t("paused") || "En pause"}
                                            </>
                                        ) : (
                                            <>
                                                <Play size={11} />
                                                {t("auto") || "Auto"}
                                            </>
                                        )}
                                    </div>
                                )}

                                {medias[mediaIndex]?.type === "image" && (

                                    <img
                                        key={mediaIndex}
                                        src={getMediaUrl(medias[mediaIndex].url)}
                                        alt={product?.name_product}
                                        onClick={pauseMediaSlider}
                                        className="
                                            media-fade-in
                                            w-full
                                            h-full
                                            object-contain
                                            cursor-pointer
                                            select-none
                                            transition-transform
                                            duration-500
                                        "
                                    />

                                )}


                                {medias[mediaIndex]?.type === "video" && (

                                    <video
                                        key={mediaIndex}

                                        ref={videoRef}

                                        autoPlay
                                        muted
                                        controls
                                        loop
                                        playsInline

                                        onClick={pauseMediaSlider}

                                        onLoadedMetadata={(e) => {
                                            e.target.volume = 0.5;
                                        }}

                                        className="
                                            media-fade-in
                                            w-full
                                            h-full
                                            object-contain
                                            cursor-pointer
                                        "

                                    >

                                        <source
                                            src={getMediaUrl(medias[mediaIndex].url)}
                                            type="video/mp4"
                                        />

                                    </video>

                                )}

                                {/* petite feuille de style locale pour le fondu d'apparition
                                    (évite de dépendre d'un plugin Tailwind externe) */}
                                <style>{`
                                    .media-fade-in {
                                        animation: proMediaFade .45s ease both;
                                    }
                                    @keyframes proMediaFade {
                                        from { opacity: 0; transform: scale(1.02); }
                                        to   { opacity: 1; transform: scale(1); }
                                    }
                                `}</style>


                                {/* Navigation média */}

                                {medias.length > 1 && (

                                    <div className="
                                            absolute
                                            bottom-4
                                            left-1/2
                                            -translate-x-1/2
                                            flex
                                            gap-2
                                        ">

                                        {medias.map((_, i) => (

                                            <button

                                                key={i}

                                                onClick={() => {
                                                    setMediaIndex(i);
                                                    pauseMediaSlider();
                                                }}

                                                aria-label={`${t("view_media") || "Voir le média"} ${i + 1}`}

                                                className={`
                                                        h-2
                                                        rounded-full
                                                        transition-all
                                                        duration-300
                                                        ${mediaIndex === i
                                                        ?
                                                        "bg-[#007782] w-6"
                                                        :
                                                        "bg-white/60 hover:bg-white/80 w-2"
                                                    }
                                                    `}

                                            />

                                        ))}

                                    </div>

                                )}

                            </div>

                            {/* Miniatures (facultatif mais pro) */}
                            <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory scrollbor_hidden">
                                {variantsProduct.map((v, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setIndex(i)}
                                        className={`w-16 h-16 rounded-lg border-2 flex-shrink-0 overflow-hidden snap-start transition-all ${index === i ? 'border-indigo-600 shadow-sm' : 'border-transparent opacity-60 hover:opacity-90'}`}
                                    >
                                        <img src={getMediaUrl(v.image)} className="w-full h-full object-cover" alt="" />
                                    </button>
                                ))}
                            </div>

                            {/* LOCALISATION — affichage desktop */}
                            <section className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-900">Localisation</h3>
                                        <p className="mt-0.5 text-xs text-slate-500">Emplacement indiqué pour cet article</p>
                                    </div>
                                    <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-500">Carte</span>
                                </div>
                                <div className="p-2">
                                    <MapView
                                        key={`${mapPosition.latitude}-${mapPosition.longitude}`}
                                        initialPosition={mapPosition}
                                        onChange={(position) => {
                                            console.log("Position sélectionnée :", position);
                                        }}
                                        styleMap={{ height: "280px", width: "100%", zIndex: 0, borderRadius: "8px" }}
                                    />
                                </div>
                            </section>
                        </div>

                        {/* SECTION DROITE : INFOS */}
                        <div className="mt-6 lg:mt-0">

                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 leading-tight">
                                        {product?.name_product}
                                    </h1>
                                    <p className="text-xs font-bold text-indigo-500 mt-1 tracking-widest uppercase">
                                        Ref: {product?.code_reference}
                                    </p>
                                    <p className="text-xs font-bold text-amber-600 mt-1 tracking-widest uppercase">
                                        {product?.categorie_product}
                                    </p>
                                </div>
                                <ProfilPopPov />
                            </div>

                            <div className="mt-5 flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">

                                <div className="text-3xl font-black text-[#007782]">
                                    <RendrePrixProduitMonnaie item={product} />
                                </div>

                                <PrintNumberStars t={t} productNbViews={product?.view_count} />

                            </div>

                            {/* COLORS */}
                            {variantsProduct[0]?.color && (
                                <div className="mt-8">
                                    <h3 className="text-sm font-semibold text-slate-900 mb-3">{t("color_prod")}</h3>
                                    <div className="flex gap-3">
                                        {variantsProduct.map((variant, i) => (
                                            <button
                                                key={i}
                                                onClick={() => { setSelectedColor(variant.color); setIndex(i); }}
                                                className={`w-9 h-9 rounded-full border-2 shadow-sm transition-all ${selectedColor === variant.color ? "ring-2 ring-[#007782] ring-offset-2 scale-110" : "border-white"}`}
                                                style={{ backgroundColor: variant.color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* DESCRIPTION */}
                            <div className="mt-8">
                                <h3 className="text-sm font-semibold text-slate-900 mb-2">{t("description_prod")}</h3>
                                <div className="text-slate-600 leading-relaxed text-sm">
                                    <TextParagraphs text={product?.description_product?.toLowerCase()} />
                                </div>
                            </div>

                            {/* ATTRIBUTES GRID */}
                            <div className="mt-8 grid grid-cols-2 gap-3">
                                {Object.entries(product?.attributes || {}).map(([key, value]) => (
                                    <div key={key} className="flex flex-col p-3 bg-slate-50 rounded-lg border border-slate-200">
                                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{key}</span>
                                        <span className="text-sm font-semibold text-slate-800">{String(value)}</span>
                                    </div>
                                ))}
                            </div>

                            {/* ACTION BUTTONS */}
                            <div className="mt-8 flex gap-3">

                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 flex items-center justify-center gap-3 py-4 bg-[#007782] hover:bg-[#00636c] text-white rounded-lg font-semibold shadow-sm shadow-slate-200 hover:shadow-2xl hover:-translate-y-0.5 transition-all active:scale-95"
                                >
                                    <ShoppingCart size={20} />
                                    {t("add_in_basket")}
                                </button>

                                <div className="p-4 bg-white text-slate-500 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-500 transition-colors">
                                    <LikeButton
                                        contentType="product"
                                        objectId={product.id}
                                        initialLiked={product.is_liked}
                                        initialCount={product.likes_count}
                                    />
                                </div>

                            </div>

                            {/* LOGISTICS */}
                            <div className="mt-8 flex flex-wrap gap-5 py-5 border-y border-slate-200">

                                {operations.map((op, i) => (

                                    <div key={i} className="flex items-center gap-3">

                                        <div className="p-2 bg-slate-50 rounded-lg">
                                            <img src={op.logo} className="w-5 h-5 grayscale opacity-70" alt="" />
                                        </div>

                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">{op.title}</span>
                                            <span className="text-xs font-semibold text-slate-700">{op.value}</span>
                                        </div>

                                    </div>
                                ))}

                            </div>

                            {/* LOCALISATION — affichage mobile */}
                            <section className="md:hidden mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="border-b border-slate-100 px-4 py-3">
                                    <h3 className="text-sm font-semibold text-slate-900">Localisation</h3>
                                    <p className="mt-0.5 text-xs text-slate-500">Emplacement indiqué pour cet article</p>
                                </div>
                                <div className="p-2">
                                    <MapView
                                        key={`${mapPosition.latitude}-${mapPosition.longitude}`}
                                        initialPosition={mapPosition}
                                        onChange={(position) => {
                                            console.log("Position sélectionnée :", position);
                                        }}
                                        styleMap={{ height: "260px", width: "100%", zIndex: 0, borderRadius: "8px" }}
                                    />
                                </div>
                            </section>

                            {/* FOOTER DATE */}
                            <div className="pb-[15dvh] mt-6 flex items-center justify-end text-[11px] text-slate-400 gap-2">

                                <Clock size={12} />

                                <span>
                                    {isToday
                                        ? `${t("phrasaleDate")} ${createdDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
                                        : `${createdDate.toLocaleDateString("fr-FR")} ${t("at")} ${createdDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`}
                                </span>

                            </div>

                        </div>
                    </div>

                    {sameProductCategory?.length > 1 && (
                        <div className="mt-6 mb-2 px-1">

                            {/* Séparateur */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="flex-1 h-px bg-gray-200" />
                                <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                                    {t("same_category_products") || "Autres produits"}
                                </span>
                                <div className="flex-1 h-px bg-gray-200" />
                            </div>

                            {/* Liste horizontale – visible mobile + desktop */}
                            <div className="relative">
                                <div
                                    className="
                                        flex
                                        gap-3
                                        overflow-x-auto
                                        snap-x
                                        snap-mandatory
                                        scrollbar-hidden
                                        pb-2
                                        px-1
                                    "
                                >
                                    {sameProductCategory
                                        .filter((prod) => prod.id !== product?.id)
                                        .map((prod) => (
                                        <div
                                            key={prod.id}
                                            className="
                                                snap-start
                                                flex-shrink-0
                                                w-28
                                                sm:w-32
                                                md:w-36
                                                group
                                                rounded-xl
                                                border
                                                border-slate-200
                                                bg-white
                                                shadow-sm
                                                hover:shadow-lg
                                                hover:border-[#007782]/40
                                                transition-all
                                                cursor-pointer
                                            "
                                            onClick={() => {
                                                dispatch(updateSelectedProduct(prod));
                                                setMediaIndex(0);
                                                setIndex(0);
                                            }}
                                        >
                                            <img
                                                src={getMediaUrl(prod?.variants?.[0]?.image || prod?.image_product)}
                                                alt={prod?.name_product || "Produit"}
                                                loading="lazy"
                                                className="
                                                    w-full
                                                    h-24
                                                    sm:h-28
                                                    object-contain
                                                    rounded-t-lg
                                                    transition-transform
                                                    duration-300
                                                    group-hover:scale-105
                                                "
                                            />
                                            <div className="p-2 text-center">
                                                <p className="text-xs font-medium text-gray-800 truncate">
                                                    {prod?.name_product || "-"}
                                                </p>
                                                {prod?.price_product && (
                                                    <p className="text-[11px] text-[#007782] font-semibold mt-0.5">
                                                        {prod.price_product} {prod?.currency_price || ""}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                </div>


            </div>

        </div>,

        document.body

    );
};

export default ProductDetailsSection;