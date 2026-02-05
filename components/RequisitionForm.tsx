
import React, { useState, useEffect, useCallback } from 'react';
import { Requisition, Beneficiary, Currency, RequisitionStatus, FileAttachment, Bank, Classification } from '../types';
import { viewFileInNewTab } from '../utils';

interface RequisitionFormProps {
    onSave: (requisition: Requisition) => void;
    onCancel: () => void;
    existingRequisition: Requisition | null;
    beneficiaries: Beneficiary[];
    nextId: number;
    users: { creators: string[] };
    banks: Bank[];
    classifications: Classification[];
}

const RequisitionForm: React.FC<RequisitionFormProps> = ({ onSave, onCancel, existingRequisition, beneficiaries, nextId, users, banks, classifications }) => {
    
    const initialState = {
        id: existingRequisition?.id || nextId,
        creationDate: existingRequisition?.creationDate || new Date().toISOString().split('T')[0],
        paymentDate: existingRequisition?.paymentDate || '',
        rfc: existingRequisition?.rfc || '',
        beneficiary: existingRequisition?.beneficiary || '',
        bank: existingRequisition?.bank || '',
        accountNumber: existingRequisition?.accountNumber || '',
        clabe: existingRequisition?.clabe || '',
        cie: existingRequisition?.cie || '',
        reference: existingRequisition?.reference || '',
        currency: existingRequisition?.currency || Currency.PESOS,
        amountMXN: existingRequisition?.amountMXN || 0,
        classification: existingRequisition?.classification || '',
        concept: existingRequisition?.concept || '',
        invoiceSeries: existingRequisition?.invoiceSeries || '',
        invoiceNumber: existingRequisition?.invoiceNumber || '',
        project: existingRequisition?.project || '',
        observations: existingRequisition?.observations || '',
        isUrgent: existingRequisition?.isUrgent || false,
        exchangeRate: existingRequisition?.exchangeRate || undefined,
        amountForeign: existingRequisition?.amountForeign || undefined,
        foreignBank: existingRequisition?.foreignBank || '',
        foreignAccount: existingRequisition?.foreignAccount || '',
        wireABA: existingRequisition?.wireABA || '',
        achABA: existingRequisition?.achABA || '',
        swift: existingRequisition?.swift || '',
        supportFile: existingRequisition?.supportFile || undefined,
        status: existingRequisition?.status || RequisitionStatus.Pendiente,
        createdBy: existingRequisition?.createdBy || users.creators[0],
    };
    
    const [formState, setFormState] = useState<Requisition>(initialState);

    const handleBeneficiaryChange = (beneficiaryName: string) => {
        const selectedBeneficiary = beneficiaries.find(b => b.name === beneficiaryName);
        if (selectedBeneficiary) {
            setFormState(prev => ({
                ...prev,
                beneficiary: selectedBeneficiary.name,
                rfc: selectedBeneficiary.rfc,
                bank: selectedBeneficiary.bank,
                accountNumber: selectedBeneficiary.accountNumber,
                clabe: selectedBeneficiary.clabe,
                cie: selectedBeneficiary.cie,
                reference: selectedBeneficiary.reference,
                currency: selectedBeneficiary.currency,
                foreignBank: selectedBeneficiary.foreignBank || '',
                foreignAccount: selectedBeneficiary.foreignAccount || '',
                wireABA: selectedBeneficiary.wireABA || '',
                achABA: selectedBeneficiary.achABA || '',
                swift: selectedBeneficiary.swift || '',
            }));
        } else {
             setFormState(prev => ({ ...prev, beneficiary: beneficiaryName }));
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormState(prev => ({ ...prev, [name]: checked }));
        } else {
             setFormState(prev => ({ ...prev, [name]: value }));
        }

        if (name === "beneficiary") {
            handleBeneficiaryChange(value);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const fileAttachment: FileAttachment = {
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    dataUrl: reader.result as string,
                };
                setFormState(prev => ({ ...prev, supportFile: fileAttachment }));
            };
            reader.readAsDataURL(file);
        }
    };

    const calculateAmountMXN = useCallback(() => {
        if (formState.currency !== Currency.PESOS && formState.amountForeign && formState.exchangeRate) {
            setFormState(prev => ({ ...prev, amountMXN: prev.amountForeign! * prev.exchangeRate! }));
        }
    }, [formState.currency, formState.amountForeign, formState.exchangeRate]);
    
    useEffect(() => {
        calculateAmountMXN();
    }, [calculateAmountMXN]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formState);
    };
    
    const isForeignCurrency = formState.currency === Currency.DOLARES || formState.currency === Currency.EUROS;

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">No. Requisición</label>
                    <input type="text" value={formState.id} disabled className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-gray-100" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Fecha Elaboración</label>
                    <input type="date" name="creationDate" value={formState.creationDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Fecha Pago</label>
                    <input type="date" name="paymentDate" value={formState.paymentDate} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Elaboró</label>
                     <select name="createdBy" value={formState.createdBy} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                        {users.creators.map(user => <option key={user} value={user}>{user}</option>)}
                    </select>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Beneficiario</label>
                     <input list="beneficiaries" name="beneficiary" value={formState.beneficiary} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                     <datalist id="beneficiaries">
                        {beneficiaries.map(b => <option key={b.id} value={b.name} />)}
                     </datalist>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">RFC</label>
                    <input type="text" name="rfc" value={formState.rfc} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
            </div>

            {formState.currency === Currency.PESOS && (
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Banco</label>
                         <input list="banks" name="bank" value={formState.bank} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                        <datalist id="banks">
                           {banks.map(b => <option key={b.clave} value={b.nombreCorto} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">No. Cuenta</label>
                        <input type="text" name="accountNumber" value={formState.accountNumber} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Clabe Interbancaria</label>
                        <input type="text" name="clabe" value={formState.clabe} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
            )}
           
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">CIE</label>
                    <input type="text" name="cie" value={formState.cie} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Referencia</label>
                    <input type="text" name="reference" value={formState.reference} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Moneda</label>
                    <select name="currency" value={formState.currency} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                        {Object.values(Currency).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
            
            {isForeignCurrency && (
                 <div className="p-4 border-l-4 border-blue-500 bg-blue-50">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">Detalles Moneda Extranjera</h3>
                     <p className="text-sm text-gray-600 mb-4">El tipo de cambio FIX sugerido puede consultarse en <a href="https://www.banxico.org.mx/tipcamb/main.do?page=tip&idioma=sp" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Banxico</a>.</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Tipo de Cambio</label>
                            <input type="number" step="0.0001" name="exchangeRate" value={formState.exchangeRate || ''} onChange={handleChange} required={isForeignCurrency} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Importe Moneda Extranjera</label>
                            <input type="number" step="0.01" name="amountForeign" value={formState.amountForeign || ''} onChange={handleChange} required={isForeignCurrency} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
                        <div><label className="block text-sm font-medium">Bank</label><input type="text" name="foreignBank" value={formState.foreignBank} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">Account</label><input type="text" name="foreignAccount" value={formState.foreignAccount} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">Wire ABA</label><input type="text" name="wireABA" value={formState.wireABA} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">ACH ABA</label><input type="text" name="achABA" value={formState.achABA} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                        <div><label className="block text-sm font-medium">SWIFT</label><input type="text" name="swift" value={formState.swift} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" /></div>
                    </div>
                 </div>
            )}
            
             <div>
                <label className="block text-sm font-medium text-gray-700">Importe en Pesos (MXN)</label>
                <input type="number" step="0.01" name="amountMXN" value={formState.amountMXN} onChange={handleChange} required disabled={isForeignCurrency} className={`mt-1 block w-full p-2 border border-gray-300 rounded-md ${isForeignCurrency ? 'bg-gray-100' : ''}`} />
            </div>

             <div>
                <label className="block text-sm font-medium text-gray-700">Clasificación</label>
                 <input list="classifications" name="classification" value={formState.classification} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                 <datalist id="classifications">
                    {classifications.map(c => <option key={c.id} value={c.name} />)}
                 </datalist>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Concepto</label>
                <textarea name="concept" value={formState.concept} onChange={handleChange} required rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Serie Factura</label>
                    <input type="text" name="invoiceSeries" value={formState.invoiceSeries} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">No. Factura</label>
                    <input type="text" name="invoiceNumber" value={formState.invoiceNumber} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Proyecto</label>
                    <input type="text" name="project" value={formState.project} onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                </div>
            </div>

             <div>
                <label className="block text-sm font-medium text-gray-700">Observaciones</label>
                <textarea name="observations" value={formState.observations} onChange={handleChange} rows={3} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
            </div>
            
             <div>
                <label className="block text-sm font-medium text-gray-700">Archivo Soporte</label>
                 <input type="file" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                 {formState.supportFile && (
                    <div className="mt-2 text-sm text-gray-600">
                        Archivo cargado: {formState.supportFile.name}
                        <button type="button" onClick={() => viewFileInNewTab(formState.supportFile)} className="ml-2 text-blue-600 hover:underline">Ver</button>
                        <a href={formState.supportFile.dataUrl} download={formState.supportFile.name} className="ml-2 text-green-600 hover:underline">Descargar</a>
                     </div>
                 )}
            </div>

             <div className="flex items-center">
                <input type="checkbox" name="isUrgent" checked={formState.isUrgent} onChange={handleChange} className="h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500" />
                <label htmlFor="isUrgent" className="ml-2 block text-sm font-medium text-red-700">Marcar como Urgente</label>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">Guardar</button>
            </div>
        </form>
    );
};

export default RequisitionForm;
