import React from 'react'

const NoContentComp = ({ content }) => {

    return (

        <div className="text-center p-2 mx-3 border border-gray-300 text-gray rounded-full w-1/2 md:w-auto mt-20 my-7">

            {content}

        </div>
    )
}

export default NoContentComp;

