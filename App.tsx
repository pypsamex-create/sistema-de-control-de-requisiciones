
import React, { useState, useMemo, useCallback } from 'react';
import { Requisition, Beneficiary, RequisitionStatus, Currency, Bank, Classification, FileAttachment } from './types';
import { initialRequisitions, initialBeneficiaries, BANKS as initialBanks, CLASSIFICATIONS as initialClassifications, USERS } from './constants';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import RequisitionTable from './components/RequisitionTable';
import RequisitionForm from './components/RequisitionForm';
import RequisitionDetailModal from './components/RequisitionDetailModal';
import BeneficiaryForm from './components/BeneficiaryForm';
import Settings from './components/Settings';
import Modal from './components/Modal';
import ConfirmModal from './components/ConfirmModal';
import BeneficiaryManagement from './components/BeneficiaryManagement';
import BankList from './components/BankList';
import ClassificationList from './components/ClassificationList';
import Login from './components/Login';

type View = 'requisitions' | 'beneficiaries';

const App: React.FC = () => {
    const [requisitions, setRequisitions] = useState<Requisition[]>(initialRequisitions);
    const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(initialBeneficiaries);
    const [users, setUsers] = useState(USERS);
    const [banks, setBanks] = useState<Bank[]>(initialBanks);
    const [classifications, setClassifications] = useState<Classification[]>(initialClassifications);
    const [loggedInUser, setLoggedInUser] = useState<string | null>(null);

    const [currentView, setCurrentView] = useState<View>('requisitions');
    
    // Modal states
    const [isRequisitionModalOpen, setRequisitionModalOpen] = useState(false);
    const [isBeneficiaryModalOpen, setBeneficiaryModalOpen] = useState(false);
    const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
    const [isBankListModalOpen, setBankListModalOpen] = useState(false);
    const [isClassificationListModalOpen, setClassificationListModalOpen] = useState(false);
    const [viewingRequisition, setViewingRequisition] = useState<Requisition | null>(null);
    const [confirmModal, setConfirmModal] = useState<{ 
        isOpen: boolean; 
        title: string; 
        message: string; 
        onConfirm: () => void;
        confirmText?: string;
        confirmButtonClass?: string;
    }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

    // Editing states
    const [editingRequisition, setEditingRequisition] = useState<Requisition | null>(null);
    const [editingBeneficiary, setEditingBeneficiary] = useState<Beneficiary | null>(null);

    const [filters, setFilters] = useState<any>({});

    const closeConfirmModal = () => setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => {} });

    const getNextRequisitionNumber = () => {
        if (requisitions.length === 0) return 1;
        const maxId = Math.max(...requisitions.map(r => r.id));
        return maxId + 1;
    };

    const handleOpenRequisitionModal = (requisition: Requisition | null = null) => {
        setEditingRequisition(requisition);
        setRequisitionModalOpen(true);
    };

    const handleSaveRequisition = (requisition: Requisition) => {
        if (editingRequisition) {
            setRequisitions(requisitions.map(r => r.id === requisition.id ? requisition : r));
        } else {
            const newRequisition = { ...requisition, id: getNextRequisitionNumber() };
            setRequisitions([...requisitions, newRequisition]);
        }
        setEditingRequisition(null);
        setRequisitionModalOpen(false);
    };

    const handleDeleteRequisition = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirmar Eliminación',
            message: `¿Está seguro de que desea eliminar la requisición #${id}? Esta acción no se puede deshacer.`,
            onConfirm: () => {
                setRequisitions(prev => prev.filter(r => r.id !== id));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Eliminación',
            confirmButtonClass: 'bg-red-600 hover:bg-red-700'
        });
    };
    
    const handleReview = (id: number) => {
         setConfirmModal({
            isOpen: true,
            title: 'Confirmar Revisión',
            message: `¿Desea marcar esta requisición como revisada como ${loggedInUser}?`,
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Revisada, reviewedBy: loggedInUser } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Revisión',
            confirmButtonClass: 'bg-green-600 hover:bg-green-700'
        });
    };

    const handleAuthorize1 = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirmar Autorización Nivel 1',
            message: `¿Desea aprobar esta requisición (nivel 1) como ${loggedInUser}?`,
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Autorizada1, authorizedBy: loggedInUser } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Autorización',
            confirmButtonClass: 'bg-blue-600 hover:bg-blue-700'
        });
    };

    const handleAuthorize2 = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirmar Autorización Nivel 2',
            message: `¿Desea aprobar esta requisición (nivel 2) como ${loggedInUser}?`,
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Autorizada, authorizedBy2: loggedInUser } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Autorización',
            confirmButtonClass: 'bg-blue-600 hover:bg-blue-700'
        });
    };
    
    const handleCancelReview = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Cancelar Revisión',
            message: '¿Está seguro de que desea cancelar la revisión? La requisición volverá al estado "Pendiente".',
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Pendiente, reviewedBy: undefined } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Sí, Cancelar',
            confirmButtonClass: 'bg-orange-600 hover:bg-orange-700'
        });
    };

    const handleCancelAuthorize1 = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Cancelar Autorización Nivel 1',
            message: '¿Está seguro de que desea cancelar la autorización de nivel 1? La requisición volverá al estado "Revisada".',
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Revisada, authorizedBy: undefined } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Sí, Cancelar',
            confirmButtonClass: 'bg-orange-600 hover:bg-orange-700'
        });
    };

    const handleCancelAuthorize2 = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Cancelar Autorización Nivel 2',
            message: '¿Está seguro de que desea cancelar la autorización de nivel 2? La requisición volverá al estado "Autorizada 1".',
            onConfirm: () => {
                setRequisitions(requisitions.map(r => 
                    r.id === id ? { ...r, status: RequisitionStatus.Autorizada1, authorizedBy2: undefined } : r
                ));
                closeConfirmModal();
            },
            confirmText: 'Sí, Cancelar',
            confirmButtonClass: 'bg-orange-600 hover:bg-orange-700'
        });
    };

    const handleUploadPaymentReceipt = (requisitionId: number, file: FileAttachment) => {
        setRequisitions(requisitions.map(r => 
            r.id === requisitionId ? { ...r, paymentReceipt: file, status: RequisitionStatus.Pagada } : r
        ));
    };

    const handleOpenBeneficiaryModal = (beneficiary: Beneficiary | null = null) => {
        setEditingBeneficiary(beneficiary);
        setBeneficiaryModalOpen(true);
    };

    const handleSaveBeneficiary = (beneficiary: Beneficiary) => {
        if (editingBeneficiary) {
            setBeneficiaries(beneficiaries.map(b => b.id === beneficiary.id ? beneficiary : b));
        } else {
            const newBeneficiary = { ...beneficiary, id: (beneficiaries[beneficiaries.length - 1]?.id || 0) + 1 };
            setBeneficiaries([...beneficiaries, newBeneficiary]);
        }
        setEditingBeneficiary(null);
        setBeneficiaryModalOpen(false);
    };
    
    const handleDeleteBeneficiary = (id: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirmar Eliminación',
            message: `¿Está seguro de que desea eliminar este beneficiario? Esta acción no se puede deshacer.`,
            onConfirm: () => {
                setBeneficiaries(prev => prev.filter(b => b.id !== id));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Eliminación',
            confirmButtonClass: 'bg-red-600 hover:bg-red-700'
        });
    };
    
    const handleSaveBank = (bank: Bank) => {
        if(!banks.find(b => b.clave === bank.clave)) {
            setBanks([...banks, bank].sort((a,b) => a.clave.localeCompare(b.clave)));
        } else {
            alert('La clave del banco ya existe.');
        }
    };

    const handleSaveClassification = (classification: Classification) => {
        const existing = classifications.find(c => c.id === classification.id);
        if (existing) {
            setClassifications(classifications.map(c => c.id === classification.id ? classification : c));
        } else {
            setClassifications([...classifications, classification].sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric: true })));
        }
    };

    const handleDeleteClassification = (id: string) => {
        setConfirmModal({
            isOpen: true,
            title: 'Confirmar Eliminación',
            message: `¿Está seguro de que desea eliminar la clasificación con ID "${id}"? Esta acción no se puede deshacer.`,
            onConfirm: () => {
                setClassifications(prev => prev.filter(c => c.id !== id));
                closeConfirmModal();
            },
            confirmText: 'Confirmar Eliminación',
            confirmButtonClass: 'bg-red-600 hover:bg-red-700'
        });
    };

    const filteredRequisitions = useMemo(() => {
        return requisitions.filter(req => {
            const {
                status,
                startDate,
                endDate,
                paymentStartDate,
                paymentEndDate,
                beneficiary,
                concept,
                bank,
                classification,
                amount,
                currency
            } = filters;

            if (status && status !== 'Todas' && req.status !== status) return false;
            if (startDate && new Date(req.creationDate) < new Date(startDate)) return false;
            if (endDate && new Date(req.creationDate) > new Date(endDate)) return false;
            if (paymentStartDate && req.paymentDate && new Date(req.paymentDate) < new Date(paymentStartDate)) return false;
            if (paymentEndDate && req.paymentDate && new Date(req.paymentDate) > new Date(paymentEndDate)) return false;
            if (beneficiary && !req.beneficiary.toLowerCase().includes(beneficiary.toLowerCase())) return false;
            if (concept && !req.concept.toLowerCase().includes(concept.toLowerCase())) return false;
            if (bank && req.bank !== bank) return false;
            if (classification && req.classification !== classification) return false;
            if (amount && req.amountMXN !== parseFloat(amount)) return false;
            if (currency && req.currency !== currency) return false;
            
            return true;
        });
    }, [requisitions, filters]);

    const exportData = useCallback(() => {
        const data = {
            requisitions,
            beneficiaries,
            users,
            banks,
            classifications,
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'requisiciones_backup.json';
        a.click();
        URL.revokeObjectURL(url);
    }, [requisitions, beneficiaries, users, banks, classifications]);

    const importData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target?.result as string);
                    if (data.requisitions && data.beneficiaries) {
                        setRequisitions(data.requisitions);
                        setBeneficiaries(data.beneficiaries);
                        if(data.users) setUsers(data.users);
                        if(data.banks) setBanks(data.banks);
                        if(data.classifications) setClassifications(data.classifications);
                        alert('Datos importados correctamente.');
                    } else {
                        alert('El archivo JSON no tiene el formato correcto.');
                    }
                } catch (error) {
                    alert('Error al leer el archivo JSON.');
                    console.error(error);
                }
            };
            reader.readAsText(file);
        }
    }, []);

    const handleLogin = (username: string) => {
        setLoggedInUser(username);
    };

    const handleLogout = () => {
        setLoggedInUser(null);
    };

    if (!loggedInUser) {
        const allUsers = [...new Set([...users.creators, ...users.reviewers, ...users.approvers1, ...users.approvers2])];
        return <Login onLogin={handleLogin} users={allUsers} />;
    }

    return (
        <div className="min-h-screen text-gray-800">
            <header className="bg-white shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <h1 className="text-3xl font-bold text-gray-900">Sistema de Control de Requisiciones</h1>
                </div>
            </header>

            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
                    <Header
                        onNewRequisition={() => handleOpenRequisitionModal()}
                        onManageBeneficiaries={() => setCurrentView('beneficiaries')}
                        onShowRequisitions={() => setCurrentView('requisitions')}
                        onViewBanks={() => setBankListModalOpen(true)}
                        onViewClassifications={() => setClassificationListModalOpen(true)}
                        onSettings={() => setSettingsModalOpen(true)}
                        onExport={exportData}
                        onImport={importData}
                        currentView={currentView}
                        currentUser={loggedInUser}
                        onLogout={handleLogout}
                    />
                </div>

                {currentView === 'requisitions' && (
                    <>
                        <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
                             <h2 className="text-xl font-semibold mb-4">Filtros de Búsqueda</h2>
                            <FilterBar onFilterChange={setFilters} />
                        </div>
                        
                        <div className="bg-white p-6 rounded-lg shadow-lg">
                            <RequisitionTable
                                requisitions={filteredRequisitions}
                                currentUser={loggedInUser}
                                onEdit={handleOpenRequisitionModal}
                                onDelete={handleDeleteRequisition}
                                onUploadPaymentReceipt={handleUploadPaymentReceipt}
                                onReview={handleReview}
                                onAuthorize1={handleAuthorize1}
                                onAuthorize2={handleAuthorize2}
                                onViewDetails={setViewingRequisition}
                                onCancelReview={handleCancelReview}
                                onCancelAuthorize1={handleCancelAuthorize1}
                                onCancelAuthorize2={handleCancelAuthorize2}
                            />
                        </div>
                    </>
                )}

                {currentView === 'beneficiaries' && (
                    <div className="bg-white p-6 rounded-lg shadow-lg">
                         <BeneficiaryManagement
                            beneficiaries={beneficiaries}
                            onAdd={() => handleOpenBeneficiaryModal(null)}
                            onEdit={handleOpenBeneficiaryModal}
                            onDelete={handleDeleteBeneficiary}
                         />
                    </div>
                )}
            </main>

            {isRequisitionModalOpen && (
                <Modal title={editingRequisition ? "Editar Requisición" : "Nueva Requisición"} onClose={() => { setRequisitionModalOpen(false); setEditingRequisition(null); }}>
                    <RequisitionForm
                        onSave={handleSaveRequisition}
                        onCancel={() => { setRequisitionModalOpen(false); setEditingRequisition(null); }}
                        existingRequisition={editingRequisition}
                        beneficiaries={beneficiaries}
                        nextId={getNextRequisitionNumber()}
                        users={users}
                        banks={banks}
                        classifications={classifications}
                    />
                </Modal>
            )}

            {viewingRequisition && (
                <RequisitionDetailModal
                    requisition={viewingRequisition}
                    onClose={() => setViewingRequisition(null)}
                />
            )}

            {isBeneficiaryModalOpen && (
                <Modal title={editingBeneficiary ? "Editar Beneficiario" : "Nuevo Beneficiario"} onClose={() => { setBeneficiaryModalOpen(false); setEditingBeneficiary(null); }}>
                    <BeneficiaryForm
                        onSave={handleSaveBeneficiary}
                        onCancel={() => { setBeneficiaryModalOpen(false); setEditingBeneficiary(null); }}
                        existingBeneficiary={editingBeneficiary}
                        banks={banks}
                    />
                </Modal>
            )}
            
            {isBankListModalOpen && (
                 <Modal title="Gestión de Bancos" onClose={() => setBankListModalOpen(false)}>
                    <BankList banks={banks} onSave={handleSaveBank} />
                </Modal>
            )}

            {isClassificationListModalOpen && (
                 <Modal title="Gestión de Clasificaciones" onClose={() => setClassificationListModalOpen(false)}>
                    <ClassificationList 
                        classifications={classifications} 
                        onSave={handleSaveClassification}
                        onDelete={handleDeleteClassification}
                    />
                </Modal>
            )}

            {isSettingsModalOpen && (
                <Modal title="Configuración de Usuarios" onClose={() => setSettingsModalOpen(false)}>
                    <Settings currentUsers={users} onSave={setUsers} />
                </Modal>
            )}
            
            {confirmModal.isOpen && (
                <ConfirmModal 
                    title={confirmModal.title}
                    message={confirmModal.message}
                    onConfirm={confirmModal.onConfirm}
                    onClose={closeConfirmModal}
                    confirmText={confirmModal.confirmText}
                    confirmButtonClass={confirmModal.confirmButtonClass}
                />
            )}
        </div>
    );
};

export default App;
