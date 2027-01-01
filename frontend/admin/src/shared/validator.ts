// Simples validador estilo Zod para schemas de formulário

type SchemaNode = {
  _type: unknown;
};

function defineObject<Shape extends Record<string, SchemaNode>>(shape: Shape) {
  return {
    defineObject: <S extends Record<string, SchemaNode>>(s: S) => s,
    shape,
    _type: 'object',
  } as unknown as {
    Infer: { [K in keyof Shape]: unknown };
  };
}

function string() {
  return {
    _type: 'string',
    email(msg: string) {
      return { _type: 'string', email: true, message: msg };
    },
    min(n: number, msg: string) {
      return { _type: 'string', min: n, message: msg };
    },
  };
}

export const v = {
  defineObject,
  string,
};
