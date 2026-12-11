import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateCategorySelected } from '../slices/navigateSlice';
import { useTranslation } from 'react-i18next';
import { ENDPOINTS, ItemsNav, CONSTANTS} from '../utils';
import clsx from "clsx";

const SearchBar = ({disabled = false }) => {

    const { t } = useTranslation();
    const categorySelectedOnSearch = useSelector(state => state.navigate.categorySelectedOnSearch)
    const categoryButtonHover = useSelector(state => state?.navigate?.currentButonCategoryHover)

    const [selectedCategory, setSelectedCategory] = useState(categorySelectedOnSearch?.category || "");
    const dispatch=useDispatch()
    const [searchTerm, setSearchTerm] = useState(null);
    const searchBtnRef = useRef(null);
    const currentNav = useSelector(state => state.navigate.currentNav);

    //const [itemsNav, setItemsNav] = useState([])

    const handleSubmit = (e) => {

        e.preventDefault();

        dispatch(updateCategorySelected({
            category: selectedCategory??CONSTANTS?.ALL,
            query: searchTerm?.toLowerCase()===(t(CONSTANTS?.ALL))?.toLowerCase()?t(CONSTANTS?.ALL):searchTerm}))
    };

    useEffect(

        () => {

            setSelectedCategory(categorySelectedOnSearch?.category??CONSTANTS?.ALL)

        }, [categorySelectedOnSearch]
    )

    useEffect(

        () => {

            setSelectedCategory(categoryButtonHover)

        }, [categoryButtonHover]
    )

    useEffect(() => {

        const handleFocus = () => {
        };

        const btn = searchBtnRef.current;

        if (btn) {

            btn.addEventListener("focus", handleFocus);
        }

        //setItemsNav(LIST_CATEGORY.map(e => e?.idx));

        return () => {

            if (btn) {

                btn.removeEventListener("focus", handleFocus);
            }
        };

    },[]);

    return (

        <span
            className={`sticky top-[6dvh] md:top-1 flex justify-center items-start z-10 md:z-50 py-6 px-3 w-full md:px-0 md:w-1/2 scroll:pt-5 md:py-0 lg:py-0 ${currentNav === ENDPOINTS?.HOME ? "w-full" :"sticky top-0 "}
                  ${ItemsNav.includes(currentNav) ? "w-full" : !!currentNav && "hidden"}`}
        >
            <form
                onSubmit={handleSubmit}
                className={clsx(
                    "mt-0 rounded-full hover:shadow-xl",
                    "relative flex",
                    searchTerm ? "w-full" : "w-full"
                )}
            >
                <button
                    type="submit"
                    className="bg-white/10  px-2.5 border-r-0 border border-gray-200   text-sm z-10 text-sm text-gray-900  rounded-l-full dark:placeholder-gray-400 dark:text-white focus:outline-none focus:ring-0 "
                    disabled={disabled}
                >
                    <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="1" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg>

                    <span className="sr-only">{t("Search")}</span>

                </button>

                <input
                    ref={searchBtnRef}
                    type="search"
                    className={`bg-white/10  block px-0.5 py-1.5 w-full z-10 text-md rounded-e-full border-l-0 border border-gray-200 dark:placeholder-gray-400 focus:outline-none focus:ring-0`}
                    placeholder={`${t("Search")} ${selectedCategory ? selectedCategory?.replace(/_/g, " ").toLowerCase() : (t('All')).toLowerCase() } `}
                    value={searchTerm??""}
                    onChange={(e) => {
                        setSearchTerm(e.target.value)
                    }}
                    required
                    disabled={disabled}
                />

            </form>

        </span>
    );
};

export default SearchBar;
