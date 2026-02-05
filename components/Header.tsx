
import React, { useRef } from 'react';
import { PlusIcon, UserGroupIcon, Cog6ToothIcon, ArrowDownTrayIcon, ArrowUpTrayIcon, BuildingLibraryIcon, TagIcon, TableCellsIcon, UserCircleIcon, ArrowRightOnRectangleIcon } from './icons';

interface HeaderProps {
    onNewRequisition: () => void;
    onManageBeneficiaries: () => void;
    onShowRequisitions: () => void;
    onViewBanks: () => void;
    onViewClassifications: () => void;
    onSettings: () => void;
    onExport: () => void;
    onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
    currentView: 'requisitions' | 'beneficiaries';
    currentUser: string;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
    onNewRequisition, 
    onManageBeneficiaries,
    onShowRequisitions,
    onViewBanks,
    onViewClassifications,
    onSettings, 
    onExport, 
    onImport,
    currentView,
    currentUser,
    onLogout,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const getButtonClass = (viewName: 'requisitions' | 'beneficiaries') => {
        const baseClass = "flex items-center gap-2 font-semibold px-4 py-2 rounded-lg shadow-md transition duration-300";
        if (currentView === viewName) {
            return `${baseClass} bg-blue-600 text-white`;
        }
        return `${baseClass} bg-white text-gray-700 hover:bg-gray-100`;
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <button
                    onClick={onNewRequisition}
                    className="flex items-center gap-2 bg-green-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-green-700 transition duration-300"
                >
                    <PlusIcon />
                    Nueva Requisición
                </button>
                <div className="h-8 border-l border-gray-300 mx-2"></div>
                 <button onClick={onShowRequisitions} className={getButtonClass('requisitions')}>
                    <TableCellsIcon />
                    Requisiciones
                </button>
                <button onClick={onManageBeneficiaries} className={getButtonClass('beneficiaries')}>
                    <UserGroupIcon />
                    Beneficiarios
                </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-md">
                    <UserCircleIcon />
                    <span className="font-semibold">{currentUser}</span>
                </div>
                <button
                    onClick={onLogout}
                    className="flex items-center gap-2 bg-red-500 text-white font-semibold p-2 rounded-lg shadow-md hover:bg-red-600 transition duration-300" title="Cerrar Sesión"
                >
                    <ArrowRightOnRectangleIcon />
                </button>
                 <div className="h-8 border-l border-gray-300 mx-2"></div>
                 <button
                    onClick={onViewBanks}
                    className="flex items-center gap-2 bg-white text-gray-700 font-semibold p-2 rounded-lg shadow-md hover:bg-gray-100 transition duration-300" title="Bancos"
                >
                    <BuildingLibraryIcon />
                </button>
                <button
                    onClick={onViewClassifications}
                    className="flex items-center gap-2 bg-white text-gray-700 font-semibold p-2 rounded-lg shadow-md hover:bg-gray-100 transition duration-300" title="Clasificaciones"
                >
                    <TagIcon />
                </button>
                 <div className="h-8 border-l border-gray-300 mx-2"></div>
                <button
                    onClick={onExport}
                    className="flex items-center gap-2 bg-gray-500 text-white font-semibold p-2 rounded-lg shadow-md hover:bg-gray-600 transition duration-300" title="Exportar Datos"
                >
                    <ArrowDownTrayIcon />
                </button>
                 <button
                    onClick={handleImportClick}
                    className="flex items-center gap-2 bg-gray-500 text-white font-semibold p-2 rounded-lg shadow-md hover:bg-gray-600 transition duration-300" title="Importar Datos"
                >
                    <ArrowUpTrayIcon />
                </button>
                 <input
                    type="file"
                    ref={fileInputRef}
                    onChange={onImport}
                    accept=".json"
                    className="hidden"
                />
                <button
                    onClick={onSettings}
                    className="flex items-center justify-center bg-gray-200 text-gray-700 p-2 rounded-lg shadow-md hover:bg-gray-300 transition duration-300" title="Configuración"
                >
                    <Cog6ToothIcon />
                </button>
            </div>
        </div>
    );
};

export default Header;
