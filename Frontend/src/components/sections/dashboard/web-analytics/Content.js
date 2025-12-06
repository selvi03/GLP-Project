import React, { Component } from 'react';
import Averagenycountry from '../../home/Averagenycountry';
import Googleanalytics from './Googleanalytics';
import Sessions from './Sessions';
import Topbar from './Topbar';
import Topuser from './Topuser';
import Websiteaudience from './Websiteaudience';
import PaymentSummaryTable from './Paymentsummary';
class Content extends Component {
    render() {
        return (
            <div className="ms-content-wrapper">
                <div className="row">
                      {/*}   <Topbar />*/}
                    <Websiteaudience /> 
                    <div className="col-xl-5 col-md-12">
                        <Googleanalytics />
                        <Sessions /> 
                    </div>
                </div>
                <div className="row">
                    <Topuser />
                    <div className="col-xl-7 col-md-12">
                        <Averagenycountry />
                    </div>
                </div>
            </div>
        );
    }
}

export default Content;