import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import bannerImg from '../assets/baner.png';

const products = [
    "LH25 3.0", "LH35 3.0", "CH25L", "CH35L", "CQ35L 2.0", "CQ50L 2.0",
    "FH25", "FH35", "FQ35 2.0", "FQ50 2.0", "FQ50L 2.0",
    "HE25L4K 2.0", "HQ35L4K", "HQ50L4K", "HX60L4K"
];

const PurchaseRequestForm = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredProducts = products.filter(product =>
        product.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectProduct = (product) => {
        setFormData(prev => ({ ...prev, purchasedProduct: product }));
        setIsDropdownOpen(false);
        setSearchQuery('');
    };

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                email: user.email || '',
                firstName: user.displayName?.split(' ')[0] || '',
                lastName: user.displayName?.split(' ').slice(1).join(' ') || ''
            }));
        }
    }, [user]);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        email: '',
        purchasedProduct: '',
        streetAddress: '',
        suburb: '',
        city: '',
        postcode: '',
        marketingInterest: '',
        experience: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const [receiptFile, setReceiptFile] = useState(null);
    const [receiptPreview, setReceiptPreview] = useState(null);
    const [boxPhotoFile, setBoxPhotoFile] = useState(null);
    const [boxPhotoPreview, setBoxPhotoPreview] = useState(null);

    const handleReceiptChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setReceiptFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setReceiptPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleBoxPhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBoxPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setBoxPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.purchasedProduct) {
            setError('Please select which Thermal Monocular you purchased');
            window.scrollTo(0, 0);
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const isPublic = !user;
            const endpoint = isPublic
                ? `${API_BASE_URL}/api/public/purchase-requests`
                : `${API_BASE_URL}/api/admin/purchase-requests`;

            const formDataToSubmit = new FormData();
            Object.keys(formData).forEach(key => {
                formDataToSubmit.append(key, formData[key]);
            });

            if (receiptFile) {
                formDataToSubmit.append('receipt', receiptFile);
            }
            if (boxPhotoFile) {
                formDataToSubmit.append('boxPhoto', boxPhotoFile);
            }

            const headers = {};
            if (!isPublic) {
                const token = await user.getIdToken();
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: headers,
                body: formDataToSubmit
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to submit request');
            }

            setSuccess('Redemption form submitted successfully! You are now eligible for the FREE Hikmicro M15 Trail Camera.');
            setFormData({
                firstName: '',
                lastName: '',
                phoneNumber: '',
                email: '',
                purchasedProduct: '',
                streetAddress: '',
                suburb: '',
                city: '',
                postcode: '',
                marketingInterest: '',
                experience: ''
            });
            setReceiptFile(null);
            setReceiptPreview(null);
            setBoxPhotoFile(null);
            setBoxPhotoPreview(null);

            window.scrollTo(0, 0);

        } catch (err) {
            setError(err.message);
            window.scrollTo(0, 0);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent py-8 px-[10px] sm:px-6 lg:px-8 font-sans relative z-10">
            <div className="max-w-3xl mx-auto space-y-4">
                <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 relative">
                    <div className="w-full">
                        <img src={bannerImg} alt="Banner" className="w-full h-auto object-cover" />
                    </div>

                    <div className="p-6 sm:p-10">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Redemption Form: M15 2026 March Massive Sale</h1>
                        <p className="text-sm text-gray-700 leading-relaxed mb-6">
                            Welcome to March Massive Sale from New Zealand Hunting & Fishing and Huntsman Optics. <br /><br />
                            Please fill out this form and attach the receipt for your qualifying purchase. <br /><br />
                            <strong>MARCH MASSIVE DEAL</strong><br />
                            Receive a free M15 Trail Cam courtesy of Huntsman Optics with a purchase of one of these quality thermal monoculars from HIKMICRO: LH25 3.0, LH35 3.0, CH25L, CH35L, CQ35L 2.0, CQ50L 2.0, FH25, FH35, FQ35 2.0, FQ50 2.0, FQ50L 2.0, HE25L4K 2.0, HQ35L4K, HQ50L4K, HX60L4K <br /><br />
                            Free M15 while supplies last.
                        </p>
                        <p className="text-xs text-gray-400 italic">
                            * Indicates required question
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="bg-white rounded-xl shadow-md p-6 border-l-8 border-red-600 animate-slide-in">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}
                {success && (
                    <div className="bg-white rounded-xl shadow-md p-6 border-l-8 border-green-600 animate-slide-in">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <p className="text-green-700 font-medium">{success}</p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* First Name */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            First Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            name="firstName"
                            required
                            value={formData.firstName}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Last Name */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Last Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            name="lastName"
                            required
                            value={formData.lastName}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Street Address */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Street Address <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            name="streetAddress"
                            required
                            value={formData.streetAddress}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Suburb/Town */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Suburb/Town
                        </label>
                        <input
                            type="text"
                            name="suburb"
                            value={formData.suburb}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* City */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            City <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            name="city"
                            required
                            value={formData.city}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Postcode */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Postcode <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            name="postcode"
                            required
                            value={formData.postcode}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Email */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Email <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Phone Number */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Phone Number <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="tel"
                            name="phoneNumber"
                            required
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            className="w-full sm:w-2/3 border-b border-gray-300 focus:border-red-600 focus:outline-none py-2 transition-all duration-300 bg-transparent text-gray-900 placeholder-gray-400 group-focus-within:border-red-600"
                            placeholder="Your answer"
                        />
                    </div>

                    {/* Marketing Interest */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Would you like further information from New Zealand Hunting & Fishing including HIKMICRO Products? <span className="text-red-600">*</span>
                        </label>
                        <div className="space-y-4">
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="marketingInterest"
                                    value="Yes"
                                    checked={formData.marketingInterest === 'Yes'}
                                    onChange={handleChange}
                                    required
                                    className="w-5 h-5 text-red-600 border-gray-300 focus:ring-red-500 focus:ring-offset-0"
                                />
                                <span className="text-gray-700 group-hover:text-red-600 transition-colors">Yes</span>
                            </label>
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="marketingInterest"
                                    value="No"
                                    checked={formData.marketingInterest === 'No'}
                                    onChange={handleChange}
                                    required
                                    className="w-5 h-5 text-red-600 border-gray-300 focus:ring-red-500 focus:ring-offset-0"
                                />
                                <span className="text-gray-700 group-hover:text-red-600 transition-colors">No</span>
                            </label>
                        </div>
                    </div>

                    {/* Purchased Product */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-6">
                            Which Thermal Monocular did you purchase? <span className="text-red-600">*</span>
                        </label>

                        <div className="relative w-full sm:w-2/3">
                            <div
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className={`w-full border-b border-gray-300 py-2 cursor-pointer flex justify-between items-center transition-all duration-300 ${isDropdownOpen ? 'border-red-600' : 'hover:border-gray-400'}`}
                            >
                                <span className={formData.purchasedProduct ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                                    {formData.purchasedProduct || 'Choose your product'}
                                </span>
                                <svg
                                    className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isDropdownOpen ? 'transform rotate-180 text-red-600' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>

                            {isDropdownOpen && (
                                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden animate-slide-up">
                                    <div className="p-3 border-b border-gray-100">
                                        <div className="relative">
                                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                            <input
                                                type="text"
                                                placeholder="Search products..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-red-500 bg-gray-50"
                                                autoFocus
                                            />
                                        </div>
                                    </div>
                                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                        {filteredProducts.length > 0 ? (
                                            filteredProducts.map((product, idx) => (
                                                <div
                                                    key={idx}
                                                    onClick={() => handleSelectProduct(product)}
                                                    className={`px-4 py-3 text-sm cursor-pointer transition-colors flex items-center justify-between ${formData.purchasedProduct === product ? 'bg-red-50 text-red-700 font-bold' : 'text-gray-700 hover:bg-gray-50'}`}
                                                >
                                                    {product}
                                                    {formData.purchasedProduct === product && (
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-6 text-center text-gray-400 text-sm italic">
                                                No products found matching "{searchQuery}"
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        {/* Hidden input for HTML5 validation if needed, or depends on handleSubmit requirement */}
                        <input type="hidden" name="purchasedProduct" value={formData.purchasedProduct} required />
                    </div>

                    {/* Receipt Upload */}
                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 group focus-within:shadow-md transition-shadow">
                        <label className="block text-base font-medium text-gray-900 mb-2">
                            Upload Proof of Purchase <span className="text-red-600">*</span>
                        </label>
                        <p className="text-sm text-gray-600 mb-2">Click the link below to upload your receipt as proof of purchase. A proof of purchase is required to receive your free M15 Trail Cam.</p>
                        <p className="text-xs text-gray-500 mb-6">Upload 1 supported file: PDF or image. Max 10 MB.</p>
                        <div className="flex flex-col items-start gap-4">
                            <input
                                type="file"
                                accept="image/*,application/pdf"
                                required
                                onChange={handleReceiptChange}
                                className="block w-full text-sm text-gray-500
                                          file:mr-4 file:py-2 file:px-4
                                          file:rounded-full file:border-0
                                          file:text-sm file:font-semibold
                                          file:bg-red-50 file:text-red-700
                                          hover:file:bg-red-100
                                          transition-all duration-300"
                            />
                            {receiptPreview && (
                                <div className="relative mt-4 group">
                                    <img
                                        src={receiptPreview}
                                        alt="Receipt Preview"
                                        className="w-full max-w-md h-auto rounded-lg shadow-md border border-gray-100"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => { setReceiptFile(null); setReceiptPreview(null); }}
                                        className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-10 py-3 text-white font-bold rounded-xl shadow-md transition-all duration-300 transform active:scale-95 ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-lg'}`}
                            style={{ background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' }}
                        >
                            {loading ? 'Sending...' : 'Submit'}
                        </button>
                        <div className="hidden sm:block text-[10px] text-gray-400 uppercase tracking-widest font-black">
                            Huntsman Optics Portal - Nz Secure Form
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PurchaseRequestForm;
