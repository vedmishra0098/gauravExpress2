import { NextResponse } from "next/server";

export async function POST(request, { params }) {
    const { action } = params;

    const apiMap = {
        "create_warehouse": "/create_warehouse",
        "remove-warehouse": "/remove-warehouse",
        "warehouse-list": "/warehouse-list",
        "ndr-action": "/ndr-action",
    };

    if (!apiMap[action]) {
        return NextResponse.json({ status: false, responsemsg: "Invalid action" }, { status: 400 });
    }

    const accessKey = process.env.PARCELX_ACCESS_KEY;
    const secretKey = process.env.PARCELX_SECRET_KEY;

    if (!accessKey || !secretKey) {
        return NextResponse.json(
            { status: false, responsemsg: "Missing ParcelX API keys in environment" },
            { status: 500 }
        );
    }

    // Base64 encode
    const authToken = Buffer.from(`${accessKey}:${secretKey}`).toString("base64");

    const baseUrl = "https://app.parcelx.in/api/v3";
    const url = `${baseUrl}${apiMap[action]}`;

    const headers = {
        "access-token": authToken,
        "Content-Type": "application/json",
    };

    try {
        const body = await request.json();
        let response;

        // API expects GET for warehouse list
        if (action === "warehouse-list") {
            response = await fetch(url, { method: "GET", headers });
        } else {
            response = await fetch(url, {
                method: "POST",
                headers,
                body: JSON.stringify(body),
            });
        }

        const data = await response.json();
        return NextResponse.json(data, { status: 200 });
    } catch (err) {
        return NextResponse.json(
            { status: false, responsemsg: `Server Error: ${err.message}` },
            { status: 500 }
        );
    }
}

// GET endpoint for tracking and NDR shipments
export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    const accessKey = process.env.PARCELX_ACCESS_KEY;
    const secretKey = process.env.PARCELX_SECRET_KEY;

    if (!accessKey || !secretKey) {
        return NextResponse.json(
            { status: false, responsemsg: "Missing ParcelX API keys in environment" },
            { status: 500 }
        );
    }

    // Base64 encode
    const authToken = Buffer.from(`${accessKey}:${secretKey}`).toString("base64");

    let apiUrl;

    // Handle different GET actions
    if (action === "track-order") {
        const awb = searchParams.get("awb");
        if (!awb) {
            return NextResponse.json(
                { status: false, responsemsg: "AWB number is required" },
                { status: 400 }
            );
        }
        apiUrl = `https://app.parcelx.in/api/v3/track_order?awb=${awb}`;
    }
    else if (action === "track-shipment") {
        const awb = searchParams.get("awb");
        if (!awb) {
            return NextResponse.json(
                { status: false, responsemsg: "AWB number is required" },
                { status: 400 }
            );
        }
        apiUrl = `https://app.parcelx.in/api/v3/shipments-details?awb=${awb}`;
    }
    else if (action === "ndr-shipments") {
        const ndrType = searchParams.get("ndr_type") || "initiated";
        const fromDate = searchParams.get("from_date");
        const toDate = searchParams.get("to_date");

        if (!fromDate || !toDate) {
            return NextResponse.json(
                { status: false, responsemsg: "from_date and to_date are required" },
                { status: 400 }
            );
        }

        apiUrl = `https://app.parcelx.in/api/v3/ndr-shipments?ndr_type=${ndrType}&from_date=${fromDate}&to_date=${toDate}`;
    }
    else {
        return NextResponse.json(
            { status: false, responsemsg: "Invalid action" },
            { status: 400 }
        );
    }

    try {
        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "access-token": authToken,
                "Content-Type": "application/json",
            },
        });

        const data = await response.json();

        if (!response.ok) {
            return NextResponse.json(
                { status: false, responsemsg: data.responsemsg || "API request failed" },
                { status: response.status }
            );
        }

        return NextResponse.json(data, { status: 200 });
    } catch (err) {
        return NextResponse.json(
            { status: false, responsemsg: `Server Error: ${err.message}` },
            { status: 500 }
        );
    }
}