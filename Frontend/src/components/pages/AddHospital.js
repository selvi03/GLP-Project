import React, { Component, Fragment } from 'react';
import MetaTags from "react-meta-tags";
import Sidenav from '../layouts/Sidenav';
import Topbar from '../layouts/Topbar';
import Quickbar from '../layouts/Quickbar';
import Content from '../sections/hospitalmatser/Content';

class AddHospital extends Component {
    render() {
        return (
            <Fragment>
                <MetaTags>
                    <title>Weedoboard React | Add Product</title>
                    <meta
                        name="description"
                        content="#"
                    />
                </MetaTags>
                <div className="body ms-body ms-aside-left-open ms-primary-theme" id="body">
                    <Sidenav />
                    <main className="body-content">
                     {/*}     {/*}   <Topbar />*/}
                        <Content/>
                    </main>
                    <Quickbar />
                </div>
            </Fragment>
        );
    }
}

export default AddHospital;