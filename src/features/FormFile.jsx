
import React, { useState, useEffect, useRef } from "react";
//import { useTranslation } from "react-i18next";

const FormElementFileUpload = ({
    label = "Uploader une image",
    onFileSelect,
    getFile,
    maxSizeMB = 5,
    getImage,
    multiple = false,
    required = true,
    imageLoaded
}) => {
    const [previewUrls, setPreviewUrls] = useState([]);
    const [fileNames, setFileNames] = useState([]);
    const [error, setError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);

    const inputRef = useRef(null);
    //const { t } = useTranslation();

    // Traitement commun : sélection classique ou glisser-déposer
    const handleFiles = (fileList) => {
        if (!fileList || fileList.length === 0) return;

        let files = Array.from(fileList);

        if (!multiple) {
            files = files.slice(0, 1);
        }

        const validFiles = [];
        const previews = [];
        const names = [];
        const errors = [];

        files.forEach((file) => {
            if (!file.type.startsWith("image/")) {
                errors.push(`${file.name} n'est pas une image.`);
                return;
            }

            const fileSizeMB = file.size / (1024 * 1024);

            if (fileSizeMB > maxSizeMB) {
                errors.push(
                    `${file.name} dépasse la taille maximale de ${maxSizeMB} Mo.`
                );
                return;
            }

            validFiles.push(file);
            previews.push(URL.createObjectURL(file));
            names.push(file.name);
        });

        if (validFiles.length === 0) {
            setError(errors.join(" "));
            setPreviewUrls([]);
            setFileNames([]);

            getFile && getFile(null);
            onFileSelect && onFileSelect(null);

            return;
        }

        setError(errors.length > 0 ? errors.join(" ") : null);
        setPreviewUrls(previews);
        setFileNames(names);

        getImage && getImage(previews);
        getFile && getFile(validFiles);
        onFileSelect && onFileSelect(validFiles);
    };

    const handleImageUpload = (e) => {
        handleFiles(e.target.files);

        // Permet de sélectionner à nouveau le même fichier
        e.target.value = "";
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        handleFiles(e.dataTransfer.files);
    };

    // Nettoyage des URLs temporaires
    useEffect(() => {
        return () => {
            previewUrls.forEach((url) => {
                URL.revokeObjectURL(url);
            });
        };
    }, [previewUrls]);

    const hasImages = previewUrls.length > 0 && imageLoaded;

    return (
        <div className="w-full max-w-2xl mx-auto">

            {/* Titre */}
            <div className="mb-4">
                <label className="block text-base font-semibold text-gray-800">
                    {label}
                    {required && (
                        <span className="text-red-500 ml-1">*</span>
                    )}
                </label>

                <p className="text-sm text-gray-500 mt-1">
                    Ajoutez des photos de votre article pour attirer davantage
                    d'acheteurs.
                </p>
            </div>

            {/* Zone de dépôt */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`
                    relative flex flex-col items-center justify-center
                    min-h-[190px] p-6 rounded-2xl cursor-pointer
                    border-2 border-dashed transition-all duration-200
                    ${isDragging
                        ? "border-teal-600 bg-teal-50 scale-[1.01]"
                        : "border-gray-300 bg-gray-50 hover:border-teal-500 hover:bg-teal-50/50"
                    }
                `}
            >
                <input
                    ref={inputRef}
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    multiple={multiple}
                    onChange={handleImageUpload}
                    required={required && previewUrls.length === 0}
                    className="hidden"
                />

                {/* Icône */}
                <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center mb-3">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="27"
                        height="27"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#087f78"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                        <path d="M12 12v6" />
                        <path d="m9 15 3-3 3 3" />
                    </svg>
                </div>

                <p className="text-gray-800 font-semibold text-center">
                    {isDragging
                        ? "Déposez vos photos ici"
                        : "Ajoutez les photos de votre article"
                    }
                </p>

                <p className="text-sm text-gray-500 mt-2 text-center">
                    Glissez vos images ici ou cliquez pour parcourir vos fichiers
                </p>

                <span className="mt-4 px-5 py-2.5 rounded-full bg-teal-700 text-white text-sm font-semibold shadow-sm hover:bg-teal-800 transition">
                    Choisir des photos
                </span>

                <p className="text-xs text-gray-400 mt-3">
                    JPG, PNG, WEBP · {maxSizeMB} Mo maximum par image
                </p>
            </div>

            {/* Erreur */}
            {error && (
                <div className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-red-50 border border-red-200">
                    <span className="text-red-600">⚠</span>
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                </div>
            )}

            {/* Aperçu des photos */}
            {hasImages && (
                <div className="mt-6">

                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="font-semibold text-gray-800">
                                Vos photos
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                                {fileNames.length} photo(s) sélectionnée(s)
                            </p>
                        </div>

                        <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-full">
                            {fileNames.length} sélectionnée(s)
                        </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {previewUrls.map((url, index) => (
                            <div
                                key={`${url}-${index}`}
                                className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm"
                            >
                                <img
                                    src={url}
                                    alt={`Aperçu ${index + 1}`}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />

                                {index === 0 && (
                                    <span className="absolute top-2 left-2 bg-teal-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
                                        PHOTO PRINCIPALE
                                    </span>
                                )}

                                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                                    <p className="text-white text-xs truncate">
                                        {fileNames[index]}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-gray-400 mt-3">
                        La première photo sera utilisée comme photo principale.
                    </p>
                </div>
            )}

            {/* État vide */}
            {!hasImages && (
                <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                    <span className="text-teal-600">✓</span>
                    Des photos nettes et bien éclairées augmentent les chances
                    de vendre votre article.
                </div>
            )}
        </div>
    );
};

export default FormElementFileUpload;
