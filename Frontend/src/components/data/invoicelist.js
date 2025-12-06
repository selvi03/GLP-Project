import React from "react";
import { Link } from 'react-router-dom';

export const columns = [
    { name: "Invoice Id", selector: "id", sortable: true },
    { name: "Product Name", cell: row => <div data-tag="allowRowEvents" style={{ width: '30px', whiteSpace: 'nowrap' }}><img src={process.env.PUBLIC_URL + '/' + row.img} style={{ width: '30px', borderRadius: '50%', marginRight: '5px' }} alt="img" />{row.name}</div>, sortable: true },
    { name: "Order Id", selector: "orderid", sortable: true },
    { name: "Invoice Date", selector: "invoicedate", sortable: true },
    { name: "Qty", selector: "qty", sortable: true },
    { name: "Price", cell: row => <span data-tag="allowRowEvents" >${row.price}</span>, sortable: true },
    { 
        name: "Status", 
        cell: row => <div data-tag="allowRowEvents" ><span className={row.status === "Paid" ? 'badge badge-primary' : 'badge badge-danger'}>{row.status}</span></div>, 
        sortable: true  
    },
    { name: "Action", cell: row => <div data-tag="allowRowEvents" ><Link to='#'><i className='far fa-paper-plane ms-text-primary' /> <i className='far fa-trash-alt ms-text-danger' /></Link></div>, sortable: true },
];

export const data = [
    { id: 101, img: "assets/img/dashboard/product-1.jpg", name: "Low Rider", orderid: 5421, invoicedate: "2011/04/25", qty: 2, price: 520.50, status: "Paid" },
    { id: 102, img: "assets/img/dashboard/product-2.jpg", name: "Ingrid", orderid: 8722, invoicedate: "2011/11/02", qty: 3, price: 590.50, status: "Pending" },
    { id: 103, img: "assets/img/dashboard/product-3.jpg", name: "White Widow", orderid: 8422, invoicedate: "2012/11/13", qty: 1, price: 650.50, status: "Paid" },
    { id: 104, img: "assets/img/dashboard/product-1.jpg", name: "Low Rider", orderid: 8512, invoicedate: "2011/11/03", qty: 2, price: 450.50, status: "Paid" },
    { id: 105, img: "assets/img/dashboard/product-2.jpg", name: "Super Skunk", orderid: 8322, invoicedate: "2011/1/02", qty: 3, price: 750.50, status: "Paid" },
    { id: 106, img: "assets/img/dashboard/product-3.jpg", name: "Low Rider", orderid: 9565, invoicedate: "2014/02/25", qty: 5, price: 950.50, status: "Pending" },
    { id: 107, img: "assets/img/dashboard/product-1.jpg", name: "Super Skunk", orderid: 9565, invoicedate: "2014/02/25", qty: 1, price: 100.50, status: "Paid" },
    { id: 108, img: "assets/img/dashboard/product-2.jpg", name: "White Widow", orderid: 5625, invoicedate: "2016/08/15", qty: 2, price: 150.50, status: "Pending" },
    { id: 109, img: "assets/img/dashboard/product-3.jpg", name: "Ingrid", orderid: 3525, invoicedate: "2017/10/05", qty: 5, price: 750.50, status: "Paid" },
    { id: 110, img: "assets/img/dashboard/product-1.jpg", name: "Low Rider", orderid: 2321, invoicedate: "2022/05/03", qty: 2, price: 350.50, status: "Paid" },
    { id: 111, img: "assets/img/dashboard/product-2.jpg", name: "Low Rider", orderid: 5421, invoicedate: "2011/04/25", qty: 2, price: 150.50, status: "Paid" },
    { id: 112, img: "assets/img/dashboard/product-3.jpg", name: "Ingrid", orderid: 8722, invoicedate: "2011/07/25", qty: 1, price: 850.50, status: "Paid" },
    { id: 113, img: "assets/img/dashboard/product-1.jpg", name: "White Widow", orderid: 8422, invoicedate: "2011/02/2", qty: 4, price: 250.50, status: "Paid" },
    { id: 114, img: "assets/img/dashboard/product-2.jpg", name: "Low Rider", orderid: 8512, invoicedate: "2011/11/03", qty: 4, price: 450.50, status: "Pending" },
    { id: 115, img: "assets/img/dashboard/product-3.jpg", name: "Super Skunk", orderid: 8322, invoicedate: "2012/07/25", qty: 3, price: 650.50, status: "Paid" },
];
export default data;