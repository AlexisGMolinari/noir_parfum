import React from 'react';
import { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    actionPath?: string;
    onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon: Icon,
    title,
    description,
    actionLabel,
    actionPath,
    onAction,
}) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onAction) {
            onAction();
        } else if (actionPath) {
            navigate(actionPath);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 bg-white rounded-xl border border-gray-100 shadow-sm my-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1F3A5F] flex items-center justify-center mb-4">
                <Icon className="w-8 h-8 text-[#2563EB]" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-500 max-w-md text-sm md:text-base mb-6 leading-relaxed">
                {description}
            </p>
            {(actionLabel && (actionPath || onAction)) && (
                <button
                    onClick={handleClick}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#2563EB] text-white font-medium text-sm hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};
