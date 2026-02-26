export default function PrimaryButton({ className = '', disabled, children, ...props }) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center px-4 py-2 bg-[#9A0002] border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-[#740001] focus:bg-[#740001] active:bg-[#5c0001] focus:outline-none focus:ring-2 focus:ring-[#9A0002] focus:ring-offset-2 transition ease-in-out duration-150 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}