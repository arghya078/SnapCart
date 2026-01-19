import { auth } from "@/auth";
import uploadOnCloudinary from "@/lib/cloudinary";
import connectDb from "@/lib/db";
import Grocery from "@/models/grocery.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDb();

    // ✅ Admin check
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json(
        { message: "You are not admin" },
        { status: 403 }
      );
    }

    // ✅ Get form data
    const formData = await req.formData();

    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const unit = formData.get("unit") as string;
    const priceRaw = formData.get("price");

    // ✅ Basic validation
    if (!name || !category || !unit || !priceRaw) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // ✅ Convert price to number
    const price = Number(priceRaw);
    if (isNaN(price)) {
      return NextResponse.json(
        { message: "Invalid price" },
        { status: 400 }
      );
    }

    const file = formData.get("image") as Blob | null;

    // ✅ FIXED: Correct null handling
    let imageUrl = "";

    if (file) {
      const uploadedUrl = await uploadOnCloudinary(file);

      if (!uploadedUrl) {
        return NextResponse.json(
          { message: "Image upload failed" },
          { status: 500 }
        );
      }

      imageUrl = uploadedUrl;
    }

    // ✅ Save to DB
    const grocery = await Grocery.create({
      name,
      price,
      category,
      unit,
      image: imageUrl,
    });

    return NextResponse.json(grocery, { status: 201 });

  } catch (error) {
    console.error("Add grocery error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
