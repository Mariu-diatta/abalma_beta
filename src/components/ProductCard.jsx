import React, { useEffect, useState, useMemo, useRef } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import { Eye, ImageOff, ShoppingBag, PlayCircle } from "lucide-react";
import OwnerAvatar from "./OwnerProfil";
import ScrollingContent from "./ScrollContain";
import { addMessageNotif } from "../slices/chatSlice";
import { addToCart } from "../slices/cartSlice";
import { getMediaUrl } from "../utils";
import LikeButton from "./LikeButton";
import PrintNumberStars from "./SystemStar";

const IMAGE_SLIDE_DELAY = 3500;

const ProductCard = ({ item, isInCart, owner, openModal }) => {
    const dispatch = useDispatch();
    const { t } = useTranslation();
    const variantProduct = useMemo(() => item?.variants || [], [item?.variants]);

    const medias = useMemo(() => ([
        ...variantProduct.map(v => ({ type: "image", url: v.image })),
        ...(item?.video ? [{ type: "video", url: item.video }] : []),
    ]), [variantProduct, item?.video]);

    const [mediaIndex, setMediaIndex] = useState(0);
    const [imageError, setImageError] = useState(false);

    const currentMedia = medias[mediaIndex] || null;
    const videoHalfTimerRef = useRef(null);

    useEffect(() => {
        setMediaIndex(0);
        setImageError(false);
    }, [item?.id]);

    const goToNextMedia = () => {
        setMediaIndex((prev) => (medias.length ? (prev + 1) % medias.length : 0));
        setImageError(false);
    };

    useEffect(() => {
        if (medias.length <= 1) return;
        if (currentMedia?.type !== "image") return;

        const timer = setTimeout(goToNextMedia, IMAGE_SLIDE_DELAY);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mediaIndex, medias.length, currentMedia?.type]);

    useEffect(() => {
        return () => clearTimeout(videoHalfTimerRef.current);
    }, [mediaIndex]);

    const handleVideoLoadedMetadata = (e) => {
        const duration = e.target.duration;
        const halfDurationMs =
            Number.isFinite(duration) && duration > 0
                ? (duration / 2) * 1000
                : 30000;

        clearTimeout(videoHalfTimerRef.current);
        videoHalfTimerRef.current = setTimeout(goToNextMedia, halfDurationMs);
    };

    const handleVideoEnded = () => {
        clearTimeout(videoHalfTimerRef.current);
        goToNextMedia();
    };

    const handleAddToCart = (e) => {
        e.stopPropagation();
        dispatch(addToCart(item));
        dispatch(addMessageNotif(`Produit ${item?.code_reference} ajouté !`));
    };

    return (
        <div
            className={`
                group relative flex h-full w-full min-w-0 flex-col min-h-[100px]
                overflow-hidden rounded-2xl border border-[#e8e8e8]
                bg-white shadow-[0_1px_12px_rgba(0,0,0,0.045)]
                transition-all duration-300 ease-out
                hover:-translate-y-1 hover:border-[#d7e8e4]
                hover:shadow-[0_12px_30px_rgba(0,0,0,0.09)]
                ${isInCart ? "opacity-75 grayscale-[0.5]" : ""}
            `}
        >
            {/* Image & Modal Trigger */}
            <div className="relative ">

                {item?.quantity_product > 0 && (
                    <div className="absolute left-3 top-3 z-10">
                        <p className="rounded-full border border-white/80 bg-white/95 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#397d70] shadow-sm backdrop-blur">
                            {item.quantity_product} {t("availability")}
                        </p>
                    </div>
                )}

                {currentMedia?.type === "video" && (
                    <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2">
                        <p className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#202b28]/75 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm backdrop-blur-md">
                            <PlayCircle size={12} />
                            {t("video") || "Vidéo"}
                        </p>
                    </div>
                )}

                {/* Favoris */}
                <span className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-black/5 transition-transform active:scale-90">
                    <LikeButton
                        contentType="product"
                        objectId={item.id}
                        initialLiked={item.is_liked}
                        initialCount={item.likes_count}
                    />
                </span>

                <div
                    onClick={() => openModal(item)}
                    className="
                        relative flex aspect-square w-full cursor-pointer
                        items-center justify-center overflow-hidden
                        bg-[#f6f7f6] transition-colors duration-300
                        group-hover:bg-[#f1f4f2]
                    "
                >
                    {/* Arrière-plan flouté */}
                    {currentMedia?.type === "image" && currentMedia.url && (
                        <div
                            className="absolute inset-0 scale-110 bg-cover bg-center opacity-30 blur-xl transition-transform duration-700 group-hover:scale-125"
                            style={{
                                backgroundImage: `url(${getMediaUrl(currentMedia.url)})`
                            }}
                        />
                    )}

                    {/* Image principale */}
                    {currentMedia?.type === "image" && (
                        currentMedia.url && !imageError ? (
                            <img
                                key={mediaIndex}
                                src={getMediaUrl(currentMedia.url)}
                                alt={item?.name_product || "Produit"}
                                loading="lazy"
                                className="
                                absolute inset-0
                                z-[1]
                                w-full h-full
                                object-cover
                                transition-transform duration-500 ease-out
                                group-hover:scale-[1.035]
                            "
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="relative z-[1] flex flex-col items-center justify-center gap-2 text-[#aeb8b4]">
                                <ImageOff size={34} strokeWidth={1.35} />
                                <span className="text-[11px] font-medium">
                                    {t("no_image") || "Image indisponible"}
                                </span>
                            </div>
                        )
                    )}

                    {/* Vidéo */}
                    {currentMedia?.type === "video" && currentMedia.url && (
                        <video
                            key={mediaIndex}
                            src={getMediaUrl(currentMedia.url)}
                            autoPlay
                            muted
                            playsInline
                            onLoadedMetadata={handleVideoLoadedMetadata}
                            onEnded={handleVideoEnded}
                            className="
                                relative z-[1] h-auto max-h-full w-auto max-w-full
                                object-contain p-2
                                transition-transform duration-500 ease-out
                                group-hover:scale-[1.035]
                            "
                        />
                    )}

                    {/* Action rapide */}
                    <div className="absolute inset-x-0 bottom-4 z-10 hidden justify-center translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:flex">
                        <button className="flex items-center justify-center gap-2 rounded-full border border-[#e8e8e8] bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#303936] shadow-lg backdrop-blur transition-colors hover:bg-white">
                            <Eye size={15} />
                            <span>{t("voir_details")}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Informations produit */}
            <div className="flex flex-grow flex-col p-3.5 sm:p-4">

                {/* Vendeur et statistiques */}
                <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <OwnerAvatar owner={owner} />
                        <span className="truncate text-[11px] font-medium text-[#68736f]">
                            {owner?.nom || t("seller") || "Vendeur"}
                        </span>
                    </div>

                    <div className="ml-1 shrink-0 text-[#7b8983]">
                        <PrintNumberStars productNbViews={item?.view_count} t={t} />
                    </div>
                </div>

                {/* Nom et description */}
                <div className="flex-grow">
                    <h3 className="mb-1 line-clamp-1 text-[14px] font-semibold leading-snug text-[#26312d]">
                        {item?.name_product || "Sans nom"}
                    </h3>

                    <p className="mb-4 line-clamp-2 text-[11px] leading-relaxed text-[#8a9490]">
                        {item?.description_product?.toLowerCase()}
                    </p>
                </div>

                {/* Prix et panier */}
                <div className="flex items-center justify-between gap-2 border-t border-[#f0f2f0] pt-3">
                    <div className="min-w-0 flex-1">
                        <ScrollingContent
                            item={item}
                            t={t}
                            qut_sold={item?.quantity_product_sold}
                        />
                    </div>

                    <button
                        title="Ajouter au panier"
                        onClick={(e) => handleAddToCart(e)}
                        className="
                            flex h-10 w-10 shrink-0 cursor-pointer
                            items-center justify-center rounded-full
                            border border-[#dce8e4] bg-[#f4f8f6]
                            text-[#477f72] transition-all duration-200
                            hover:border-[#477f72] hover:bg-[#477f72]
                            hover:text-white hover:shadow-md active:scale-95
                        "
                    >
                        <ShoppingBag size={16} strokeWidth={1.8} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;