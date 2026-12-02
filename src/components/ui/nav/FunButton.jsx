import React from "react";
import Img from "./../Img";

const REPO_URL = "https://github.com/liuisaac/personal_website_v2";

const FunIcon = () => {
    return (
        <div className="absolute bottom-0 left-0 z-50 pointer-events-auto w-full bg-gradient-to-t from-black/70 to-transparent">
            <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="how'd you build this? (view source on GitHub)"
                className="inline-block ml-20 cursor-pointer"
            >
                <Img src="/funtext.svg" alt="how'd you build this?" className="w-48 h-20 z-10" />
            </a>
        </div>
    );
};

export default FunIcon;
