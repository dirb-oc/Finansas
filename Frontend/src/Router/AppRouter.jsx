import { BrowserRouter, Routes, Route } from "react-router-dom";

import AccountDetaild from "../Views/AccountDetaild";
import AssetsDetaild from "../Views/AssetsDetaild";
import AnnualStats from "../Views/AnnualStats";
import CardDetaild from "../Views/CardDetaild";
import Investments from "../Views/Investments";
import CDTDetaild from "../Views/CDTDetaild";
import Dashboard from "../Views/Dashboard";

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/anual" element={<AnnualStats />} />
                <Route path="/inversiones" element={<Investments />} />
                <Route path="/CDT" element={<CDTDetaild />} />
                <Route path="/assets" element={<AssetsDetaild />} />
                <Route path="/cuentas/:id" element={<AccountDetaild />} />
                <Route path="/tarjeta/:id" element={<CardDetaild />} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;