import React, { Component } from 'react';
import Breadcrumb from '../../layouts/Breadcrumb';
import AddHospital from './AddHospital';
import Latestproducts from './Latestproducts';

class Content extends Component {
    render() {
        return (
            <div className="ms-content-wrapper">
                <div className="row">
                    <Breadcrumb pageprev={'Manage Hospitals'} pagecurrent={'Add Hosptitals'} />
                    <Latestproducts/>
                    <AddHospital/>
                </div>
            </div>
        );
    }
}

export default Content;