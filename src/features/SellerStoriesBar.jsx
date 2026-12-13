import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { User } from "lucide-react";

import api from "../services/Axios";
import { API_ENDPOINTS } from "../services/apiEndpoints";
import { getMediaUrl } from "../utils";
import { addUser } from "../slices/chatSlice";
import { setCurrentNav } from "../slices/navigateSlice";
import LogIn from "../pages/Login";
import RegisterForm from "../pages/Register";
import updateSellers from "../slices/productSlice"

const isTrustedSeller = (owner) => !!((owner?.is_pro || owner?.is_fournisseur || owner?.is_verified) && owner?.is_subscribed);

// ─────────────────────────────────────────────────────────────────────────
// Barre "stories" façon Instagram sur la page d'accueil : met en avant les
// vendeurs actifs (anneau dégradé pour les comptes pro / vérifiés), et ouvre
// leur profil au clic — pas de fausse donnée, uniquement des vendeurs ayant
// réellement au moins une annonce en ligne.
// ─────────────────────────────────────────────────────────────────────────
const SellerStoriesBar = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const currentUser = useSelector((state) => state.auth.user);
    const sellers = useSelector(state => state.products.productOwners)
    const [loading, setLoading] = useState(true);
    const [authMode, setAuthMode] = useState(null);
    const fetchedRef = useRef(false);


    const handleSellerClick = (owner) => {
        if (!currentUser) {
            setAuthMode("login");
            return;
        }

        dispatch(addUser(owner));
        dispatch(setCurrentNav("user-profil-contact"));
        navigate("/user-profil-contact");
    };

    if (!loading && sellers.length === 0) return <></>;

    return (
        <section
            aria-label={t("featured_sellers") || "Vendeurs à la une"}
            className="px-2 pt-2 pb-1  bg-white"
        >
            <p className="text-[11px] text-center font-semibold uppercase tracking-wide text-[#8e8e8e] px-1 mb-2">
                {t("featured_sellers") || "Vendeurs à la une"}
            </p>

            <div className="flex gap-4 overflow-x-auto scrollbar-hidden px-1">

                {(sellers.length>0) && sellers.map((owner) => {
                        const trusted = isTrustedSeller(owner);
                        const avatarSrc = owner?.image_cover || owner?.image || owner?.photo_url;
                        const name = owner?.nom || owner?.prenom || t("seller") || "Vendeur";

                        return (
                            <button
                                key={owner.id}
                                onClick={() => handleSellerClick(owner)}
                                className="flex flex-shrink-0 flex-col items-center gap-1 w-16"
                                title={name}
                            >
                                <div className="relative">
                                    {avatarSrc ? (
                                        <img
                                            src={getMediaUrl(avatarSrc)}
                                            alt={name}
                                            className={`hover:shadow-lg w-16 h-16 rounded-full object-cover${trusted ? " oa-img--trusted" : ""}`}
                                            style={!trusted ? { border: "2px solid #dbdbdb" } : undefined}
                                        />

                                    ) : (
                                        <div
                                            className={`w-16 h-16 rounded-full flex items-center justify-center bg-[#f1f5f9] text-[#94a3b8]${trusted ? " oa-svg--trusted" : ""}`}
                                            style={!trusted ? { border: "2px solid #dbdbdb" } : undefined}
                                        >
                                            <User size={26} />
                                        </div>
                                    )}
                                    {owner?.is_connected && (
                                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#2ecc71] border-2 border-white" />
                                    )}
                                </div>

                                <span className="text-[11px] text-[#262626] truncate w-full text-center">
                                    {name}
                                </span>
                            </button>
                        );
                    })}
            </div>

            {authMode === "login" && (
                <LogIn onClose={() => setAuthMode(null)} callbackState={() => setAuthMode("register")} />
            )}
            {authMode === "register" && (
                <RegisterForm onClose={() => setAuthMode(null)} callbackState={() => setAuthMode("login")} />
            )}
        </section>
    );
};

export default SellerStoriesBar;
