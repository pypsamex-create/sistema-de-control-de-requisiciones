
import React from 'react';
import { Requisition } from '../types';
import { viewFileInNewTab } from '../utils';

interface RequisitionDetailModalProps {
    requisition: Requisition;
    onClose: () => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
};

const DetailRow: React.FC<{ label: string; value?: string | number | null; children?: React.ReactNode }> = ({ label, value, children }) => (
    <div className="py-2 sm:grid sm:grid-cols-3 sm:gap-4">
        <dt className="text-sm font-medium text-gray-500">{label}</dt>
        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            {children || value || '-'}
        </dd>
    </div>
);


const RequisitionDetailModal: React.FC<RequisitionDetailModalProps> = ({ requisition, onClose }) => {
    if (!requisition) return null;

    const isForeign = requisition.currency !== 'PESOS';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-2xl font-bold text-gray-800">Detalles de Requisición #{requisition.id}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {/* Columna Izquierda */}
                        <div className="border-t border-gray-200">
                           <dl>
                                <DetailRow label="No. Requisición" value={requisition.id} />
                                <DetailRow label="Fecha Elaboración" value={requisition.creationDate} />
                                <DetailRow label="Fecha Pago" value={requisition.paymentDate} />
                                <DetailRow label="Beneficiario" value={requisition.beneficiary} />
                                <DetailRow label="RFC" value={requisition.rfc} />
                                <DetailRow label="Concepto" value={requisition.concept} />
                                <DetailRow label="Clasificación" value={requisition.classification} />
                                <DetailRow label="Proyecto" value={requisition.project} />
                                <DetailRow label="Observaciones" value={requisition.observations} />
                           </dl>
                        </div>
                        {/* Columna Derecha */}
                         <div className="border-t border-gray-200">
                            <dl>
                                 <DetailRow label="Importe (MXN)" value={formatCurrency(requisition.amountMXN)} />
                                <DetailRow label="Moneda" value={requisition.currency} />
                                {isForeign && <>
                                    <DetailRow label="Tipo de Cambio" value={requisition.exchangeRate} />
                                    <DetailRow label="Importe Moneda Ext." value={requisition.amountForeign} />
                                </>}
                                <DetailRow label="Banco" value={requisition.bank || requisition.foreignBank} />
                                <DetailRow label="No. Cuenta" value={requisition.accountNumber || requisition.foreignAccount} />
                                <DetailRow label="CLABE" value={requisition.clabe} />
                                <DetailRow label="Referencia" value={requisition.reference} />
                            </dl>
                        </div>
                    </div>
                     {/* Sección de Aprobaciones */}
                     <div className="mt-6">
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">Estado y Aprobaciones</h3>
                         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div><span className="font-medium text-gray-500">Estatus:</span> <span className="font-semibold">{requisition.status}</span></div>
                            <div><span className="font-medium text-gray-500">Elaboró:</span> {requisition.createdBy}</div>
                            <div><span className="font-medium text-gray-500">Revisó:</span> {requisition.reviewedBy || 'Pendiente'}</div>
                            <div><span className="font-medium text-gray-500">Autorizó:</span> {requisition.authorizedBy || 'Pendiente'} / {requisition.authorizedBy2 || 'Pendiente'}</div>
                        </div>
                    </div>
                    {/* Sección de Archivos */}
                    <div className="mt-6">
                         <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">Archivos Adjuntos</h3>
                        <dl>
                             <DetailRow label="Archivo Soporte">
                                {requisition.supportFile ? (
                                    <div className="flex items-center gap-4">
                                        <span>{requisition.supportFile.name}</span>
                                        <button onClick={() => viewFileInNewTab(requisition.supportFile)} className="text-blue-600 hover:underline">Ver</button>
                                        <a href={requisition.supportFile.dataUrl} download={requisition.supportFile.name} className="text-green-600 hover:underline">Descargar</a>
                                    </div>
                                ) : 'No adjunto'}
                            </DetailRow>
                            <DetailRow label="Comprobante de Pago">
                                {requisition.paymentReceipt ? (
                                     <div className="flex items-center gap-4">
                                        <span>{requisition.paymentReceipt.name}</span>
                                        <button onClick={() => viewFileInNewTab(requisition.paymentReceipt)} className="text-blue-600 hover:underline">Ver</button>
                                        <a href={requisition.paymentReceipt.dataUrl} download={requisition.paymentReceipt.name} className="text-green-600 hover:underline">Descargar</a>
                                    </div>
                                ) : 'No adjunto'}
                            </DetailRow>
                        </dl>
                    </div>
                </div>
                <div className="p-4 bg-gray-50 border-t rounded-b-lg text-right">
                     <button onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-200">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RequisitionDetailModal;
