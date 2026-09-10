/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';



type MockDataDocument = MockData & Document;


@Schema({ timestamps: true })
class MockData {
    // ------------------------------------- MockData data -------------------------------------

    @Prop({ type: String, required: true })
    event: string;

    @Prop({ type: String })
    requestId?: string;

    @Prop({ type: String })
    kind?: string;

    @Prop({ type: String })
    status?: string;

    @Prop({ type: String })
    shipmentId?: string;

    @Prop({ type: String })
    errorMessage?: string;

    @Prop({ type: String })
    deliveredAt?: string;
};


const MockDataSchema = SchemaFactory.createForClass(MockData);



export {
    MockDataSchema,
    MockData,
    MockDataDocument
};
