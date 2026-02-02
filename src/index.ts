import express, { Request, Response } from 'express';

const app = express();
app.use(express.json());

interface IProduct {
    id: number;
    name: string;
    price: number;
    category: string;
}

class Product implements IProduct {
    constructor(
        public id: number,
        public name: string,
        public price: number,
        public category: string
    ) { }
}

class ProductService {
    private products: Product[] = [
        new Product(1, "Laptop", 1200, "Electronics"),
        new Product(2, "Phone", 800, "Electronics")
    ];

    public create(data: any): Product {
        const id = this.products.length > 0 ? this.products[this.products.length - 1].id + 1 : 1;
        const newProduct = new Product(id, data.name, data.price, data.category);
        this.products.push(newProduct);
        return newProduct;
    }

    public getAll(search?: string): Product[] {
        if (search) {
            const term = search.toLowerCase();
            return this.products.filter(p =>
                p.name.toLowerCase().includes(term) ||
                p.category.toLowerCase().includes(term)
            );
        }
        return this.products;
    }

    public getOne(id: string): Product | undefined {
        return this.products.find(p => p.id === parseInt(id));
    }

    public update(id: string, data: any): Product | null {
        const index = this.products.findIndex(p => p.id === parseInt(id));
        if (index === -1) return null;
        this.products[index] = { ...this.products[index], ...data, id: parseInt(id) };
        return this.products[index];
    }

    public delete(id: string): boolean {
        const index = this.products.findIndex(p => p.id === parseInt(id));
        if (index === -1) return false;
        this.products.splice(index, 1);
        return true;
    }
}

const service = new ProductService();

app.post('/products', (req: Request, res: Response) => {
    const product = service.create(req.body);
    res.status(201).json(product);
});

app.get('/products', (req: Request, res: Response) => {
    const search = req.query.search as string | undefined;
    const products = service.getAll(search);
    res.json(products);
});

app.get('/products/:id', (req: Request, res: Response): void => {
    const id = req.params.id as string;
    const product = service.getOne(id);
    if (product) {
        res.json(product);
    } else {
        res.status(404).send();
    }
});

app.put('/products/:id', (req: Request, res: Response): void => {
    const id = req.params.id as string;
    const product = service.update(id, req.body);
    if (product) {
        res.json(product);
    } else {
        res.status(404).send();
    }
});

app.delete('/products/:id', (req: Request, res: Response): void => {
    const id = req.params.id as string;
    const success = service.delete(id);
    if (success) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
});

app.listen(3000);