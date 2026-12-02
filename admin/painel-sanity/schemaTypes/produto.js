import { defineField, defineType } from "sanity";

export const produto = defineType({
  name: "produto",
  title: "Produto",
  type: "document",
  fields: [
    defineField({ name: "nome", title: "Nome", type: "string", validation: rule => rule.required() }),
    defineField({ name: "preco", title: "Preço (R$)", type: "number", validation: rule => rule.required().min(0) }),
    defineField({ name: "unidade", title: "Unidade", type: "string", options: { list: ["Matriz", "Biopark", "Funet", "Colégio Semei", "Integral"] }, validation: rule => rule.required() }),
    defineField({ name: "descricao", title: "Descrição", type: "text", rows: 3 }),
    defineField({ name: "imagem", title: "Imagem", type: "image", options: { hotspot: true } }),
    defineField({ name: "imagemUrl", title: "URL da imagem (legado)", type: "url" }),
    defineField({ name: "ativo", title: "Mostrar no site", type: "boolean", initialValue: true })
  ],
  preview: { select: { title: "nome", subtitle: "unidade" } }
});
