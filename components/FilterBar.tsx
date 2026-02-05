
import React, { useState, useEffect } from 'react';
import { RequisitionStatus, Currency } from '../types';
import { BANKS, CLASSIFICATIONS } from '../constants';
import { XCircleIcon } from './icons';

interface FilterBarProps {
    onFilterChange: (filters: any) => void;
}

const initialFilterState = {
    status: 'Todas',
    beneficiary: '',
    concept: '',
    amount: '',
    startDate: '',
    endDate: '',
    paymentStartDate: '',
    paymentEndDate: '',
    bank: '',
    classification: '',
    currency: '',
};

const FilterBar: React.FC<FilterBarProps> = ({ onFilterChange }) => {
    const [filters, setFilters] = useState(initialFilterState);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleReset = () => {
        setFilters(initialFilterState);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, value]) => value !== '' && value !== 'Todas')
            );
            onFilterChange(activeFilters);
        }, 500); // Debounce filter changes
        return () => clearTimeout(timer);
    }, [filters, onFilterChange]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Estatus</label>
                    <select name="status" value={filters.status} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="Todas">Todas</option>
                        {Object.values(RequisitionStatus).filter(s => s !== RequisitionStatus.Todas).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
                {/* Beneficiary Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Beneficiario</label>
                    <input type="text" name="beneficiary" value={filters.beneficiary} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                {/* Concept Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Concepto</label>
                    <input type="text" name="concept" value={filters.concept} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                {/* Amount Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Importe</label>
                    <input type="number" name="amount" value={filters.amount} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                {/* Creation Date Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Fecha Elaboración (Desde)</label>
                    <input type="date" name="startDate" value={filters.startDate} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Fecha Elaboración (Hasta)</label>
                    <input type="date" name="endDate" value={filters.endDate} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                {/* Payment Date Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Fecha Pago (Desde)</label>
                    <input type="date" name="paymentStartDate" value={filters.paymentStartDate} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Fecha Pago (Hasta)</label>
                    <input type="date" name="paymentEndDate" value={filters.paymentEndDate} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                {/* Bank Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Banco</label>
                    <select name="bank" value={filters.bank} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="">Todos</option>
                        {BANKS.map(bank => (
                            <option key={bank.clave} value={bank.nombreCorto}>{bank.nombreCorto}</option>
                        ))}
                    </select>
                </div>
                {/* Classification Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Clasificación</label>
                    <select name="classification" value={filters.classification} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="">Todas</option>
                        {CLASSIFICATIONS.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                    </select>
                </div>
                {/* Currency Filter */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-1">Moneda</label>
                    <select name="currency" value={filters.currency} onChange={handleChange} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="">Todas</option>
                        {Object.values(Currency).map(currency => (
                            <option key={currency} value={currency}>{currency}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="flex justify-end">
                <button 
                    onClick={handleReset} 
                    className="flex items-center gap-2 bg-red-500 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:bg-red-600 transition duration-300"
                >
                    <XCircleIcon />
                    Limpiar Filtros
                </button>
            </div>
        </div>
    );
};

export default FilterBar;
