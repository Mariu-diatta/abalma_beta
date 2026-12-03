
import React from 'react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../components/ProductCard';
import NoContentComp from '../components/NoContentComp';

const ListProductByCategory = ({ filteredItems, cartItems, owners, openModal }) => {

    const { t } = useTranslation();

    if (!filteredItems || filteredItems?.length === 0) {
        return <NoContentComp content={t('ListItemsFilterProduct.noProduct')} />;
    }

    return (
        <div className="w-full space-y-4 overflow-x-hidden">

            {/* Liste globale des produits, sans regroupement par catégorie */}
            <div className="
                grid
                grid-cols-2
                sm:grid-cols-3
                lg:grid-cols-4
                xl:grid-cols-5
                gap-2
                md:gap-4
                w-full
                px-1
                pb-3
            ">
                {filteredItems.map((item) => {

                    const isInCart = cartItems?.some(
                        (product) => product?.id === item?.id
                    );

                    return (
                        <ProductCard
                            key={item.id}
                            id={item.id}
                            item={item}
                            isInCart={isInCart}
                            owner={item?.fournisseur}
                            openModal={openModal}
                            owners={owners}
                            qut_sold={item?.quanttity_product_sold}
                        />
                    );
                })}
            </div>

        </div>
    );
};

export default ListProductByCategory;
